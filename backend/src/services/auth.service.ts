import { Request } from "express";
import { MUser, User } from "../models/User";
import { AppError } from "../utils/errors";
import bcrypt from "bcrypt";

export class AuthService {
  /** Register a new user */
  static async register(
    username: string,
    email: string,
    password: string,
    avatar3: { url: string; fileId: string }
  ) {
    const existing = await User.findOne({
      $or: [{ username }, { email }],
    });

    if (existing) {
      throw new AppError("User already exists", 409);
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = new User({
      username,
      email,
      password: hashedPassword,
      avatar: {
        url: avatar3.url,
        fileId: avatar3.fileId,
      },
    });

    await user.save();

    return { success: true, message: "User registered successfully" };
  }

  /** Login user */
  static async login(email: string, password: string, req: Request) {
    const user: MUser | null = await User.findOne({ email });
    if (!user) throw new AppError("Invalid credentials", 404);

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) throw new AppError("Invalid credentials", 401);

    // Initialize session
    req.session.userId = user._id.toString();
    req.session.username = user.username;
    req.session.email = user.email;

    return {
      success: true,
      message: "Login successful",
      user: { id: user._id, username: user.username, avatar: user.avatar.url },
    };
  }

  /** Logout user */
  static async logout(req: Request) {
    return new Promise<void>((resolve, reject) => {
      req.session.destroy((err) => {
        if (err) return reject(err);
        resolve();
      });
    });
  }

  /** Get current logged-in user */
  static async getCurrentUser(req: Request) {
    if (!req.session.userId) throw new AppError("Not authenticated", 401);

    const user = await User.findById(req.session.userId);
    if (!user) throw new AppError("User not found", 404);

    return user;
  }
}
