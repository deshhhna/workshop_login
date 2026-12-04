import { Router, type Request, type Response } from "express";
import User from "../models/User";
import type {
  ApiResponse,
  LoginBody,
  SignupBody,
  UpdateProfileBody,
} from "../../shared/types";

const router = Router();

router.post(
  "/signup",
  async (
    req: Request<{}, ApiResponse, Partial<SignupBody>>,
    res: Response<ApiResponse>
  ) => {
    try {
      const { name, email, dept, password } = req.body;

      if (!name?.trim() || !email?.trim() || !dept?.trim() || !password) {
        res.status(400).json({ message: "Please fill in all fields." });
        return;
      }

      if (password.length < 6) {
        res.status(400).json({
          message: "Password must be at least 6 characters.",
        });
        return;
      }

      const normalizedEmail = email.trim().toLowerCase();
      const existingUser = await User.findOne({ email: normalizedEmail });
      if (existingUser) {
        res.status(400).json({
          message: "This email is already registered. Please login.",
        });
        return;
      }

      const hashedPassword = await Bun.password.hash(password);
      const user = await User.create({
        name: name.trim(),
        email: normalizedEmail,
        dept: dept.trim(),
        password: hashedPassword,
      });

      res.status(201).json({
        message: "Signup successful! You can now login.",
        user: {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          dept: user.dept,
        },
      });
    } catch (err) {
      console.error("Signup error:", err);
      res.status(500).json({
        message: "Something went wrong. Please try again.",
      });
    }
  }
);

router.post(
  "/login",
  async (
    req: Request<{}, ApiResponse, Partial<LoginBody>>,
    res: Response<ApiResponse>
  ) => {
    try {
      const { email, password } = req.body;
      if (!email?.trim() || !password) {
        res.status(400).json({
          message: "Please enter email and password.",
        });
        return;
      }

      const user = await User.findOne({
        email: email.trim().toLowerCase(),
      });
      if (!user) {
        res.status(401).json({ message: "Invalid email or password." });
        return;
      }

      const isMatch = await Bun.password.verify(password, user.password);
      if (!isMatch) {
        res.status(401).json({ message: "Invalid email or password." });
        return;
      }

      res.json({
        message: `Welcome back, ${user.name}!`,
        user: {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          dept: user.dept,
        },
      });
    } catch (err) {
      console.error("Login error:", err);
      res.status(500).json({
        message: "Something went wrong. Please try again.",
      });
    }
  }
);

router.put(
  "/profile",
  async (
    req: Request<{}, ApiResponse, Partial<UpdateProfileBody>>,
    res: Response<ApiResponse>
  ) => {
    try {
      const { id, name, email, dept, currentPassword, newPassword } = req.body;

      if (
        !id ||
        !name?.trim() ||
        !email?.trim() ||
        !dept?.trim() ||
        !currentPassword
      ) {
        res.status(400).json({
          message: "Please fill in all required fields.",
        });
        return;
      }

      if (newPassword && newPassword.length < 6) {
        res.status(400).json({
          message: "New password must be at least 6 characters.",
        });
        return;
      }

      const user = await User.findById(id);
      if (!user) {
        res.status(404).json({
          message: "User not found. Please login again.",
        });
        return;
      }

      const isMatch = await Bun.password.verify(
        currentPassword,
        user.password
      );
      if (!isMatch) {
        res.status(401).json({
          message: "Current password is incorrect.",
        });
        return;
      }

      user.name = name.trim();
      user.email = email.trim().toLowerCase();
      user.dept = dept.trim();
      if (newPassword) {
        user.password = await Bun.password.hash(newPassword);
      }
      await user.save();

      res.json({
        message: "Profile updated successfully.",
        user: {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          dept: user.dept,
        },
      });
    } catch (err) {
      if (
        typeof err === "object" &&
        err !== null &&
        "code" in err &&
        err.code === 11000
      ) {
        res.status(409).json({
          message: "This email is already registered. Please use another email.",
        });
        return;
      }

      console.error("Profile update error:", err);
      res.status(500).json({
        message: "Something went wrong. Please try again.",
      });
    }
  }
);

export default router;
