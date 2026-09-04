const express = require("express");
const multer = require("multer");
const {
  createPost,
  getPosts,
  getPostDetails,
} = require("../controllers/post.controller");
const identifyUser = require("../middlewears/auth.middlewear");

const upload = multer({ storage: multer.memoryStorage() });

const postRouter = express.Router();

postRouter.post("/", upload.single("file"), identifyUser, createPost);

postRouter.get("/", identifyUser, getPosts);

postRouter.get("/details/:postId", identifyUser, getPostDetails);

module.exports = postRouter;
