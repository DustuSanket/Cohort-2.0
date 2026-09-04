const express = require("express");
const multer = require("multer");
const {
  createPost,
  getPosts,
  getPostDetails,
} = require("../controllers/post.controller");
const upload = multer({ storage: multer.memoryStorage() });

const postRouter = express.Router();

postRouter.post("/", upload.single("file"), createPost);

postRouter.get("/", getPosts);

postRouter.get("/details/:postId", getPostDetails);

module.exports = postRouter;
