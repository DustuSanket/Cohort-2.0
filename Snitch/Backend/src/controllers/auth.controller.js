import userModel from "../models/user.model.js";
import jwt from "jsonwebtoken";
import { config } from "./../config/config.js";
import redis from "../config/cache.js";

async function sendTokenResponse(user, res, message) {
  // Issue a seven-day JWT and return the authenticated user as a cookie-backed response.
  const token = jwt.sign(
    {
      id: user._id,
      role: user.role,
    },
    config.JWT_SECRET,
    { expiresIn: "7d" },
  );

  res.cookie("token", token);

  res.status(200).json({
    message,
    success: true,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      contact: user.contact,
      role: user.role,
    },
  });
}

/**
 * @desc Register a new buyer or seller account and set the authentication cookie.
 * @route POST /api/auth/register
 * @access Public
 */
export async function register(req, res) {
  const { name, email, contact, password, isSeller } = req.body;

  try {
    const existingUser = await userModel.findOne({
      $or: [{ email }, { contact }],
    });

    if (existingUser) {
      return res.status(400).json({
        message: "User already exists with this email or contact no.",
        success: false,
      });
    }

    const user = await userModel.create({
      name,
      email,
      contact,
      password,
      role: isSeller ? "Seller" : "Buyer",
    });

    await sendTokenResponse(user, res, "User registered successfully");
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: "Server Failure",
    });
  }
}

/**
 * @desc Authenticate a user by email or contact number and set the authentication cookie.
 * @route POST /api/auth/login
 * @access Public
 */
export async function login(req, res) {
  const { identifier, password } = req.body;

  try {
    const user = await userModel
      .findOne({
        $or: [{ email: identifier }, { contact: identifier }],
      })
      .select("+password");

    if (!user) {
      return res.status(400).json({
        message: "User doesn't exists with this credentials",
        success: false,
      });
    }
    const isValidPassword = user.password
      ? await user.comparePassword(password)
      : false;
    if (!isValidPassword) {
      return res.status(400).json({
        message: "Wrong Password try again",
        success: false,
      });
    }

    await sendTokenResponse(user, res, "User Logged In successfully");
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: "Server Failure",
    });
  }
}

/**
 * @desc Complete Google OAuth login or create a user from the Google profile, then redirect to the frontend.
 * @route GET /api/auth/google/callback
 * @access Public
 */
export async function googleCallback(req, res) {
  try {
    const { id, displayName, emails } = req.user;
    const email = emails[0].value;

    let user = await userModel.findOne({ email });

    if (!user) {
      user = await userModel.create({
        name: displayName,
        email,
        googleId: id,
      });
    }

    const token = jwt.sign(
      {
        id: user._id,
        role: user.role,
      },
      config.JWT_SECRET,
      { expiresIn: "7d" },
    );
    res.cookie("token", token);

    return res.redirect("http://localhost:5173/");
  } catch (error) {
    console.error(error);
    return res.redirect("http://localhost:5173/login?success=false");
  }
}

/**
 * @desc Revoke the current session token and clear the authentication cookie.
 * @route GET /api/auth/logout
 * @access Private
 */
export async function logout(req, res) {
  try {
    const token = req.cookies.token;
    await redis.set(token, Date.now().toString(), "EX", 60 * 60 * 24 * 7);
    res.clearCookie("token");
    return res.status(200).json({
      message: "Logged out successfully",
    });
  } catch (err) {
    console.error("Logout failed Error:", err);
    return res.status(500).json({
      success: false,
      message: "Failed to logout current user",
    });
  }
}

/**
 * @desc Return the authenticated user attached to the request.
 * @route GET /api/auth/me
 * @access Private
 */
export async function getMe(req, res) {
  try {
    if (!req.user) {
      return res.status(401).json({
        message: "Unauthorized: User not found",
        success: false,
      });
    }

    return res.status(200).json({
      message: "User found successfully",
      success: true,
      user: req.user,
    });
  } catch (err) {
    console.error("GetMe Error:", err);
    return res.status(500).json({
      message: "Failed to fetch the user",
      success: false,
    });
  }
}
