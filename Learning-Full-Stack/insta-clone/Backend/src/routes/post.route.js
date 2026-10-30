const express = require("express");
const multer = require("multer");
const userRouter = require("./user.route");
const {
  createPost,
  getPosts,
  getPostDetails,
  likePost,
  unlikePost,
  getFeed,
} = require("../controllers/post.controller");
const identifyUser = require("../middlewares/auth.middleware");

const upload = multer({ storage: multer.memoryStorage() });
const postRouter = express.Router();

postRouter.post("/", upload.single("file"), identifyUser, createPost);

postRouter.get("/", identifyUser, getPosts);

postRouter.get("/details/:postId", identifyUser, getPostDetails);

postRouter.post("/like/:postId", identifyUser, likePost);

postRouter.post("/unlike/:postId", identifyUser, unlikePost);

postRouter.get("/feed", identifyUser, getFeed);

module.exports = postRouter;
