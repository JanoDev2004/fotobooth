import jwt from "jsonwebtoken";
import { redis } from "../config/redis.js";
import User from "../models/auth.model.js";

const SESSION_TTL_SECONDS = 45 * 60; // 45 minutes
const SESSION_TTL_MS = SESSION_TTL_SECONDS * 1000;

const generateTokens = (userId) => {
  const accessToken = jwt.sign(
    { userId },
    process.env.ACCESS_TOKEN_SECRET || "default_access_secret_change_me",
    { expiresIn: "45m" }
  );

  const refreshToken = jwt.sign(
    { userId },
    process.env.REFRESH_TOKEN_SECRET || "default_refresh_secret_change_me",
    { expiresIn: "45m" }
  );

  return { accessToken, refreshToken };
};

const storeRefreshToken = async (userId, refreshToken) => {
  try {
    await redis.set(
      `refresh_token:${userId}`,
      refreshToken,
      "EX",
      SESSION_TTL_SECONDS
    );
  } catch (error) {
    console.error("Redis storeRefreshToken error:", error.message);
  }
};

const setCookies = (res, accessToken, refreshToken) => {
  res.cookie("accessToken", accessToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: SESSION_TTL_MS,
  });

  res.cookie("refreshToken", refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: SESSION_TTL_MS,
  });
};

const formatUser = (user) => ({
  _id: user._id,
  fullName: user.fullName,
  email: user.email,
  role: user.role,
  gender: user.gender,
  avatar: user.avatar || "",
  createdAt: user.createdAt,
});

export const signup = async (req, res) => {
  try {
    const { fullName, email, password, gender } = req.body;

    if (!fullName || !email || !password) {
      return res.status(400).json({ message: "Full name, email, and password are required" });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters long" });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase().trim() });
    if (existingUser) {
      return res.status(400).json({ message: "An account with this email already exists" });
    }

    const ip =
      req.header("x-forwarded-for")?.split(",")[0].trim() ||
      req.socket.remoteAddress ||
      "unknown";

    // Fotobooth authentication is admin-only for managing and customizing photobooth
    const user = await User.create({
      fullName: fullName.trim(),
      email: email.toLowerCase().trim(),
      password,
      gender: gender || "Male",
      role: "admin",
      lastLoginIp: ip,
      lastLoginAt: new Date(),
    });

    const { accessToken, refreshToken } = generateTokens(user._id);
    await storeRefreshToken(user._id, refreshToken);
    setCookies(res, accessToken, refreshToken);

    return res.status(201).json({
      message: "Admin account created successfully",
      user: formatUser(user),
    });
  } catch (error) {
    console.error("Signup error:", error);
    if (error.name === "ValidationError") {
      const message = Object.values(error.errors).map((val) => val.message)[0];
      return res.status(400).json({ message });
    }
    return res.status(500).json({ message: "Server error", error: error.message });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const loginAttemptKey = `login_attempts:${normalizedEmail}`;

    // 1. Check Redis for lockout (Rate Limiting via Upstash Redis)
    try {
      const currentAttempts = await redis.get(loginAttemptKey);
      if (currentAttempts && parseInt(currentAttempts, 10) >= 5) {
        return res.status(429).json({
          message: "Account locked due to too many failed attempts. Please try again in 15 minutes.",
        });
      }
    } catch (redisErr) {
      console.warn("Redis check failed, continuing without lockout block:", redisErr.message);
    }

    // 2. Find user by email
    const user = await User.findOne({ email: normalizedEmail });

    // 3. Compare password
    if (!user || !(await user.comparePassword(password))) {
      let attempts = 1;
      let remaining = 4;
      try {
        attempts = await redis.incr(loginAttemptKey);
        if (attempts === 1) {
          await redis.expire(loginAttemptKey, 15 * 60); // 15 minutes lockout
        }
        remaining = Math.max(0, 5 - attempts);
      } catch (redisErr) {
        console.warn("Redis incr failed:", redisErr.message);
      }

      const msg =
        remaining > 0
          ? `Invalid credentials. ${remaining} attempt${remaining === 1 ? "" : "s"} remaining.`
          : "Too many failed attempts. Account locked for 15 minutes.";

      return res.status(400).json({ message: msg });
    }

    // 4. Ensure admin access only
    if (user.role !== "admin") {
      return res.status(403).json({ message: "Access denied: Admin accounts only." });
    }

    // 5. Successful login -> Clear Redis attempt counter
    try {
      await redis.del(loginAttemptKey);
    } catch (redisErr) {
      console.warn("Redis del failed:", redisErr.message);
    }

    const ip =
      req.header("x-forwarded-for")?.split(",")[0].trim() ||
      req.socket.remoteAddress ||
      "unknown";

    user.lastLoginIp = ip;
    user.lastLoginAt = new Date();
    await user.save();

    const { accessToken, refreshToken } = generateTokens(user._id);
    await storeRefreshToken(user._id, refreshToken);
    setCookies(res, accessToken, refreshToken);

    return res.json({
      message: "Logged in successfully",
      user: formatUser(user),
    });
  } catch (error) {
    console.error("Login Error:", error.message);
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const logout = async (req, res) => {
  try {
    const token = req.cookies?.refreshToken;

    if (token) {
      try {
        const decoded = jwt.verify(
          token,
          process.env.REFRESH_TOKEN_SECRET || "default_refresh_secret_change_me"
        );
        if (decoded?.userId) {
          await redis.del(`refresh_token:${decoded.userId}`);
        }
      } catch (err) {
        console.log("Logout: token verification failed or expired, clearing cookies:", err.message);
      }
    }
  } catch (error) {
    console.error("Error in logout controller:", error.message);
  } finally {
    res.clearCookie("accessToken");
    res.clearCookie("refreshToken");
    return res.json({ message: "Logged out successfully" });
  }
};

export const refreshToken = async (req, res) => {
  try {
    const token = req.cookies?.refreshToken;

    if (!token) {
      return res.status(401).json({ message: "No refresh token provided" });
    }

    const decoded = jwt.verify(
      token,
      process.env.REFRESH_TOKEN_SECRET || "default_refresh_secret_change_me"
    );

    let storedToken = null;
    try {
      storedToken = await redis.get(`refresh_token:${decoded.userId}`);
    } catch (redisErr) {
      console.warn("Redis get token error:", redisErr.message);
    }

    if (!storedToken || storedToken !== token) {
      res.clearCookie("accessToken");
      res.clearCookie("refreshToken");
      return res.status(401).json({ message: "Session expired — please log in again" });
    }

    const user = await User.findById(decoded.userId).select("-password");
    if (!user) {
      res.clearCookie("accessToken");
      res.clearCookie("refreshToken");
      return res.status(401).json({ message: "User not found" });
    }

    const accessToken = jwt.sign(
      { userId: user._id },
      process.env.ACCESS_TOKEN_SECRET || "default_access_secret_change_me",
      { expiresIn: "45m" }
    );

    res.cookie("accessToken", accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 45 * 60 * 1000,
    });

    return res.json({ message: "Token refreshed successfully", user: formatUser(user) });
  } catch (error) {
    console.error("Error in refreshToken controller:", error.message);
    return res.status(401).json({ message: "Unauthorized or session expired" });
  }
};

export const getProfile = async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    return res.json(formatUser(req.user));
  } catch (error) {
    return res.status(500).json({ message: "Server error", error: error.message });
  }
};
