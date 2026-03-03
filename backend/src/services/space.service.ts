import mongoose from "mongoose";
import { Membership } from "../models/Membership";
import { MSpace, Space } from "../models/Space";
import { AppError } from "../utils/errors";
import { redisClient } from "../config/redis";
import logger from "../utils/logger";
import { createNotification } from "../utils/createNotification";
import { User, MUser } from "../models/User";

export class SpaceService {
  /** Create a new space */
  static async createSpace(
    name: string,
    description: string,
    tags: string[],
    visibility: "private" | "public",
    createdBy: string
  ) {
    const joinCode = Math.floor(100000 + Math.random() * 900000);

    const space = new Space({
      name,
      description,
      tags: tags.map((t) => t.toLowerCase()),
      joinCode,
      membersCount: 1,
      visibility,
      createdBy,
    });

    const membership = new Membership({
      userId: createdBy,
      spaceId: space._id,
      role: "owner",
    });

    try {
      await space.save();
      await membership.save();

      await redisClient.del(`userSpaces:${createdBy}`);
      return {
        success: true,
        message: "Space created successfully",
        spaceId: space._id,
      };
    } catch (error) {
      logger.error("Error creating space", error);
      throw new AppError("Error creating space", 500);
    }
  }

  /** Get all spaces a user belongs to */
  static async getUserSpaces(userId: string) {
    const cacheKey = `userSpaces:${userId}`;

    // Check cache first
    const cachedSpaces = await redisClient.get(cacheKey);
    if (cachedSpaces) {
      return JSON.parse(cachedSpaces);
    }

    try {
      const spaces = await Membership.aggregate([
        { $match: { userId: new mongoose.Types.ObjectId(userId) } },
        {
          $lookup: {
            from: "spaces",
            localField: "spaceId",
            foreignField: "_id",
            as: "space",
          },
        },
        { $unwind: "$space" },
        { $replaceRoot: { newRoot: "$space" } },
        {
          $lookup: {
            from: "users",
            localField: "createdBy",
            foreignField: "_id",
            as: "creator",
          },
        },
        { $unwind: "$creator" },
        {
          $project: {
            _id: 1,
            name: 1,
            description: 1,
            tags: 1,
            joinCode: 1,
            visibility: 1,
            membersCount: 1,
            createdBy: "$creator.username",
          },
        },
      ]);

      // Cache the result for 30 minutes
      await redisClient.setEx(cacheKey, 1800, JSON.stringify(spaces));

      return spaces;
    } catch (error) {
      logger.error("Error fetching user spaces", error);
      throw new AppError("Error fetching spaces", 500);
    }
  }

  /** Get a space by ID */
  static async getSpaceById(spaceId: string, userId: string) {
    const cacheKey = `space:${spaceId}`;

    // Check if the result is cached
    const cachedSpace = await redisClient.get(cacheKey);
    if (cachedSpace) {
      // Access control: check live membership
      const membershipExists = await Membership.exists({ spaceId, userId });
      if (!membershipExists) {
        throw new AppError("You are not authorized to access this space.", 403);
      }
      return JSON.parse(cachedSpace);
    }

    // Get specified space with proper data
    const spaceData = await Space.aggregate([
      { $match: { _id: new mongoose.Types.ObjectId(spaceId) } },
      {
        $lookup: {
          from: "users",
          localField: "createdBy",
          foreignField: "_id",
          as: "creator",
        },
      },
      { $unwind: "$creator" },
      {
        $project: {
          _id: 1,
          name: 1,
          description: 1,
          tags: 1,
          joinCode: 1,
          visibility: 1,
          membersCount: 1,
          createdBy: "$creator.username",
        },
      },
    ]);
    if (!spaceData) throw new AppError("Space not found", 404);
    const space = spaceData[0];

    // Get members of the space
    const memberships = await Membership.find({ spaceId }).populate({
      path: "userId",
      select: "username avatar.url",
    });

    const members = memberships.map((m) => {
      const user = m.userId;

      if (typeof user === "object" && "username" in user) {
        return {
          id: user._id,
          username: user.username,
          avatar: user.avatar,
        };
      }

      // fallback if not populated
      return {
        id: user.toString(),
        username: null,
        avatar: null,
      };
    });

    space.members = members;

    // 4️⃣ Access control: check if user is a member
    const membershipExists = await Membership.exists({ spaceId, userId });
    if (!membershipExists) {
      throw new AppError("You are not authorized to access this space.", 403);
    }

    // Cache the space data for 1 hour
    await redisClient.setEx(cacheKey, 1800, JSON.stringify(space));

    return space;
  }

  /** Join a space using join code */
  static async joinSpace(userId: string, joinCode: number) {
    const space = await Space.findOne<MSpace>({ joinCode }).exec();
    if (!space) throw new AppError("Space not found", 404);

    const membershipResult = await Membership.updateOne(
      { userId, spaceId: space._id },
      { $setOnInsert: { role: "member" } },
      { upsert: true }
    );

    if (membershipResult.upsertedCount === 0) {
      throw new AppError("Already a member of this space", 400);
    }

    await Space.updateOne({ _id: space._id }, { $inc: { membersCount: 1 } });

    await redisClient.del(`space:${space._id}`);
    await redisClient.del(`userSpaces:${userId}`);

    const memberships = await Membership.find({ spaceId: space._id }).select(
      "userId"
    );
    const pipeline = redisClient.multi();
    memberships.forEach((m) => pipeline.del(`userSpaces:${m.userId}`));
    await pipeline.exec();

    const otherMemberIds = memberships
      .map((m) => m.userId.toString())
      .filter((id) => id !== userId);

    const newUser = await User.findById<MUser>(userId)
      .select("username")
      .exec();
    if (!newUser) throw new AppError("User not found", 404);

    for (const memberId of otherMemberIds) {
      await createNotification({
        userId: memberId,
        type: "membership_added",
        metadata: {
          spaceId: space._id.toString(),
          role: "member",
        },
        joinUserInfo: {
          id: newUser._id.toString(),
          username: newUser.username,
        },
      });
    }

    return {
      success: true,
      message: "Joined space successfully",
      space: { id: space._id.toString(), name: space.name },
    };
  }

  /** Leave a space */
  static async leaveSpace(userId: string, spaceId: string) {
    const membership = await Membership.findOne({ userId, spaceId });
    if (!membership) throw new AppError("Not a member of this space", 400);

    const session = await Membership.startSession();
    session.startTransaction();

    try {
      await membership.deleteOne({ session });
      await Space.findByIdAndUpdate(
        spaceId,
        { $inc: { membersCount: -1 } },
        { session }
      );

      // Commit transaction
      await session.commitTransaction();

      // Clear cached space after modification
      await redisClient.del(`space:${spaceId}`);
      await redisClient.del(`userSpaces:${userId}`);

      // clear cache for other members if you store member lists per user
      const memberships = await Membership.find({ spaceId: spaceId }).select(
        "userId"
      );
      const pipeline = redisClient.multi();
      memberships.forEach((m) => pipeline.del(`userSpaces:${m.userId}`));
      await pipeline.exec();

      return { success: true, message: "Left the space successfully" };
    } catch (error) {
      await session.abortTransaction();
      logger.error("Error leaving space", error);
      throw new AppError("Error leaving space", 500);
    } finally {
      session.endSession();
    }
  }

  /** Delete a space */
  static async deleteSpace(spaceId: string, userId: string) {
    const space = await Space.findById(spaceId);
    if (!space) throw new AppError("Space not found", 404);
    if (space.createdBy.toString() !== userId)
      throw new AppError("Unauthorized", 403);

    const session = await Space.startSession();
    session.startTransaction();

    try {
      // Get all members before deleting
      const memberships = await Membership.find({ spaceId }).select("userId");

      // Delete all memberships for this space
      await Membership.deleteMany({ spaceId }, { session });

      // Delete the space itself
      await space.deleteOne({ session });

      // Commit transaction
      await session.commitTransaction();

      // Clear Redis cache for the space
      await redisClient.del(`space:${spaceId}`);

      // Clear Redis cache for all members' userSpaces
      const pipeline = redisClient.multi();
      memberships.forEach((m) => pipeline.del(`userSpaces:${m.userId}`));
      await pipeline.exec();

      return { success: true, message: "Space deleted successfully" };
    } catch (error) {
      await session.abortTransaction();
      logger.error("Error deleting space", error);
      throw new AppError("Error deleting space", 500);
    } finally {
      session.endSession();
    }
  }
}
