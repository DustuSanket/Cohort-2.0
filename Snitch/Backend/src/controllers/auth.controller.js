import userModel from "../models/user.model.js";
import jwt from "jsonwebtoken";
import { config } from "./../config/config.js";
import redis from "../config/cache.js";

/**
 * Create an authentication token, set it as an HTTP-only cookie, and return a
 * safe subset of the user profile.
 */
const getCookieOptions = () => {
  const isProd = config.NODE_ENV?.toUpperCase() === "PRODUCTION";
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: "lax",
    path: "/",
  };
};
async function sendTokenResponse(user, res, message) {
  const isProd = config.NODE_ENV?.toUpperCase() === "PRODUCTION";
  const token = jwt.sign(
    {
      id: user._id,
      role: user.role,
    },
    config.JWT_SECRET,
    { expiresIn: "7d" },
  );

  res.cookie("token", token, {
    ...getCookieOptions(),
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });

  res.status(200).json({
    message,
    success: true,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      contact: user.contact,
      role: user.role,
      googleId: user.googleId || null,
      hasPassword: Boolean(user.password),
      isGoogleLinked: Boolean(user.googleId),
      createdAt: user.createdAt,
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
        $or: [{ email: identifier.toLowerCase() }, { contact: identifier }],
      })
      .select("+password");

    if (!user) {
      return res.status(401).json({
        message: "User doesn't exists with this credentials",
        success: false,
      });
    }

    if (!user.password) {
      return res.status(400).json({
        success: false,
        message:
          "This account uses Google Sign-In. Please sign in with Google.",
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
  const isProd = config.NODE_ENV?.toUpperCase() === "PRODUCTION";
  const frontendUrl = isProd ? config.CLIENT_URL : "http://localhost:5173";
  try {
    const { id, displayName, emails } = req.user;
    const email = emails[0].value.toLowerCase();

    let user = await userModel.findOne({
      $or: [{ googleId: id }, { email: email }],
    });

    if (!user) {
      user = await userModel.create({
        name: displayName,
        email,
        googleId: id,
      });
    } else if (!user.googleId) {
      user.googleId = id;
      await user.save();
    }

    const token = jwt.sign(
      {
        id: user._id,
        role: user.role,
      },
      config.JWT_SECRET,
      { expiresIn: "7d" },
    );
    res.cookie("token", token, {
      ...getCookieOptions(),
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return res.redirect(`${frontendUrl}/`);
  } catch (error) {
    console.error(error);
    return res.redirect(`${frontendUrl}/login?success=false`);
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
    if (token) {
      await redis.set(token, Date.now().toString(), "EX", 60 * 60 * 24 * 7);
    }
    res.clearCookie("token", getCookieOptions());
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
    const user = await userModel.findById(req.user._id).select("+password");
    if (!user) {
      return res.status(401).json({
        message: "Unauthorized: User not found",
        success: false,
      });
    }

    const userData = user.toObject();
    userData.hasPassword = Boolean(user.password);
    userData.isGoogleLinked = Boolean(user.googleId);
    delete userData.password;

    return res.status(200).json({
      message: "User found successfully",
      success: true,
      user: userData,
    });
  } catch (err) {
    console.error("GetMe Error:", err);
    return res.status(500).json({
      message: "Failed to fetch the user",
      success: false,
    });
  }
}

/**
 * @desc    Update the authenticated user's name and/or contact number.
 * @route   PATCH /api/auth/profile
 * @access  Private
 */
export const updateProfile = async (req, res) => {
  try {
    const { name, contact } = req.body;
    const user = await userModel.findById(req.user._id).select("+password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (name !== undefined && name.trim()) {
      user.name = name.trim();
    }

    if (contact !== undefined) {
      const cleanedContact = contact.trim();
      if (!cleanedContact && !user.googleId) {
        return res.status(400).json({
          success: false,
          message: "Contact number is required for non-Google accounts",
        });
      }
      user.contact = cleanedContact || undefined;
    }

    await user.save();

    const userData = user.toObject();
    userData.hasPassword = Boolean(user.password);
    userData.isGoogleLinked = Boolean(user.googleId);
    delete userData.password;

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      user: userData,
    });
  } catch (err) {
    console.error("Update Profile Error:", err);
    if (err.code === 11000) {
      return res.status(400).json({
        success: false,
        message: "This contact number is already linked to another account",
      });
    }
    return res.status(500).json({
      success: false,
      message: "Failed to update profile",
    });
  }
};

/**
 * @desc    Set a password for a Google account or change the current password.
 * @route   PATCH /api/auth/password
 * @access  Private
 */
export const setOrChangePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: "New password must be at least 6 characters long",
      });
    }

    const user = await userModel.findById(req.user._id).select("+password");
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    const alreadyHasPassword = Boolean(user.password);

    if (alreadyHasPassword) {
      if (!currentPassword) {
        return res.status(400).json({
          success: false,
          message: "Current password is required",
        });
      }

      const isMatch = await user.comparePassword(currentPassword);
      if (!isMatch) {
        return res.status(400).json({
          success: false,
          message: "Current password is incorrect",
        });
      }
    }

    user.password = newPassword;
    await user.save();

    return res.status(200).json({
      success: true,
      message: alreadyHasPassword
        ? "Password changed successfully"
        : "Password set successfully! You can now log in with email/contact and password as well.",
      hasPassword: true,
    });
  } catch (err) {
    console.error("Set/Change Password Error:", err);
    return res.status(500).json({
      success: false,
      message: "Failed to update password",
    });
  }
};
