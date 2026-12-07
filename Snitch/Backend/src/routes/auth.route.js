import { Router } from "express";
import {
  registerValidator,
  loginValidator,
  updateProfileValidator,
  passwordValidator,
} from "../validators/auth.validator.js";
import {
  register,
  login,
  googleCallback,
  logout,
  getMe,
  updateProfile,
  setOrChangePassword,
} from "../controllers/auth.controller.js";
import passport from "passport";
import { identifyUser } from "../middlewares/auth.middleware.js";
import { config } from "../config/config.js";

const authRouter = Router();
const frontendUrl = config.CLIENT_URL || "http://localhost:5173";

/**
 * @route   POST /api/auth/register
 * @desc Register a buyer or seller and return an authenticated session.
 * @access  Public
 */
authRouter.post("/register", registerValidator, register);

/**
 * @route   POST /api/auth/login
 * @desc Authenticate a user with email/contact and password.
 * @access  Public
 */
authRouter.post("/login", loginValidator, login);

/**
 * @route   GET /api/auth/google
 * @desc Start Google OAuth authentication with profile and email scopes.
 * @access  Public
 */
authRouter.get(
  "/google",
  passport.authenticate("google", { scope: ["profile", "email"] }),
);

/**
 * @route   GET /api/auth/google/callback
 * @desc Complete Google OAuth and redirect to the frontend.
 * @access  Public
 */
authRouter.get(
  "/google/callback",
  passport.authenticate("google", {
    session: false,
    failureRedirect: `${frontendUrl}/login?success=false`,
  }),
  googleCallback,
);

/**
 * @route   GET /api/auth/logout
 * @desc Revoke the current authentication token and clear the cookie.
 * @access  Private
 */
authRouter.get("/logout", identifyUser, logout);

/**
 * @route   GET /api/auth/me
 * @desc Return the currently authenticated user.
 * @access  Private
 */
authRouter.get("/me", identifyUser, getMe);

/**
 * @route   PATCH /api/auth/profile
 * @desc    Update the authenticated user's profile details.
 * @access  Private
 */
authRouter.patch(
  "/profile",
  identifyUser,
  updateProfileValidator,
  updateProfile,
);

/**
 * @route   PATCH /api/auth/password
 * @desc    Set or change the authenticated user's password.
 * @access  Private
 */
authRouter.patch(
  "/password",
  identifyUser,
  passwordValidator,
  setOrChangePassword,
);

export default authRouter;
