const { Router } = require("express");
const { identifyUser } = require("../middlewares/auth.middleware");
const {
  register,
  login,
  getMe,
  logout,
} = require("../controllers/auth.controller");

const authRouter = Router();

authRouter.post("/register", register);

authRouter.post("/login", login);

authRouter.get("/get-me", identifyUser, getMe);

authRouter.get("/logout", identifyUser, logout);

module.exports = authRouter;
