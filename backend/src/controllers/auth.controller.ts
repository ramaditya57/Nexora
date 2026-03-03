import { Request, Response, NextFunction } from "express";
import { AuthService } from "../services/auth.service";
import { loginSchema, registerSchema } from "../validations/global.validations";
import { uploadToImageKit } from "../lib/imageKit";
import { ENV } from "../config/env";

export class AuthController {
  static async register(req: Request, res: Response, next: NextFunction) {
    try {
      const parsedBody = registerSchema.parse(req.body);
      const { username, email, password } = parsedBody;

      let avatar: { url: string; fileId: string } = {
        url: "https://upload.wikimedia.org/wikipedia/commons/9/99/Sample_User_Icon.png",
        fileId: "379",
      };

      if (req.file) {
        const uploadResponse = await uploadToImageKit(
          req.file.buffer,
          `avatar_${Date.now()}_${req.file.originalname}`,
          "/avatars"
        );
        avatar = {
          url: uploadResponse.url,
          fileId: uploadResponse.fileId,
        };
      }

      const result = await AuthService.register(
        username,
        email,
        password,
        avatar
      );
      res.status(201).json(result);
      return;
    } catch (err) {
      next(err);
    }
  }

  static async login(req: Request, res: Response, next: NextFunction) {
    try {
      const parsedBody = loginSchema.parse(req.body);
      const { email, password } = parsedBody;
      const result = await AuthService.login(email, password, req);
      res.status(200).json(result);
      return;
    } catch (err) {
      next(err);
    }
  }

  static async logout(req: Request, res: Response, next: NextFunction) {
    try {
      await AuthService.logout(req);

      res.clearCookie("sid", {
        httpOnly: true,
        secure: ENV.NODE_ENV === "production",
        maxAge: 1000 * 60 * 60 * 24, // 1 day
        sameSite: ENV.NODE_ENV === "production" ? "none" : "lax",
      });

      res.status(200).json({ success: true, message: "Logout successful" });
      return;
    } catch (err) {
      next(err);
    }
  }

  static async getCurrentUser(req: Request, res: Response, next: NextFunction) {
    try {
      const user = await AuthService.getCurrentUser(req);
      res.status(200).json({
        success: true,
        user: {
          id: user._id,
          username: user.username,
          avatar: user.avatar.url,
        },
      });
      return;
    } catch (err) {
      next(err);
    }
  }
}
