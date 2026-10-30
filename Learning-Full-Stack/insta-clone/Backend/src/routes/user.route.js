const express = require("express");
const identifyUser = require("../middlewares/auth.middleware");
const { follow, unfollow } = require("../controllers/user.controller");
const userRouter = express.Router();

userRouter.post("/follow/:username", identifyUser, follow);

userRouter.post("/unfollow/:username", identifyUser, unfollow);

module.exports = userRouter;
