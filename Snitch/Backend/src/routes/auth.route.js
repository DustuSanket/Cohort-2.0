import { Router } from "express";
import {
  registerValidator,
  loginValidator,
} from "../validators/auth.validator.js";
import {
  register,
  login,
  googleCallback,
  logout,
  getMe,
} from "../controllers/auth.controller.js";
import passport from "passport";
import { identifyUser } from "../middlewares/auth.middleware.js";

const authRouter = Router();

/**
 * @route   GET /api/route
 * @desc    Description of the route
 * @access  Private
 */
authRouter.post("/register", registerValidator, register);

/**
 * @route   GET /api/route
 * @desc    Description of the route
 * @access  Private
 */
authRouter.post("/login", loginValidator, login);

/**
 * @route   GET /api/route
 * @desc    Description of the route
 * @access  Private
 */
authRouter.get(
  "/google",
  passport.authenticate("google", { scope: ["profile", "email"] }),
);

/**
 * @route   GET /api/route
 * @desc    Description of the route
 * @access  Private
 */
authRouter.get(
  "/google/callback",
  passport.authenticate("google", {
    session: false,
    failureRedirect: "http://localhost:5173/login?success=false",
  }),
  googleCallback,
);

/**
 * @route   GET /api/route
 * @desc    Description of the route
 * @access  Private
 */
authRouter.get("/logout", identifyUser, logout);

/**
 * @route   GET /api/route
 * @desc    Description of the route
 * @access  Private
 */
authRouter.get("/me", identifyUser, getMe);

export default authRouter;
