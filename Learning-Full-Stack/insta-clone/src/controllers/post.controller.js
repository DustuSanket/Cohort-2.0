const multer = require("multer");
const ImageKit = require("@imagekit/nodejs");
const { toFile } = require("@imagekit/nodejs");
const jwt = require("jsonwebtoken");
const postModel = require("../models/post.model");

const upload = multer({ storage: multer.memoryStorage() });
const imageKit = new ImageKit({
  privatekey: process.env.IMAGEKIT_PRIVATE_KEY,
});

const createPost = async (req, res) => {
  const token = req.cookies.token;

  if (!token) {
    return res.status(403).json({
      message: "Unauthorized Access",
    });
  }

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch (err) {
    return res.status(401).json({
      message: "Invalid Token",
    });
  }

  const userId = decoded.id;

  const file = await imageKit.files.upload({
    file: await toFile(Buffer.from(req.file.buffer), "file"),
    fileName: "fileName",
  });

  const post = await postModel.create({
    caption: req.body.caption,
    name: file.name,
    imgUrl: file.url,
    size: Number((file.size / (1024 * 1024)).toFixed(2)) + "MB",
    Id: file.fileId,
    user: userId,
  });
  return res.status(200).json({
    message: "Post Created successfully",
    post,
  });
};

const getPosts = async (req, res) => {
  const token = req.cookies.token;

  if (!token) {
    return res.status(403).json({
      message: "Unauthorized access",
    });
  }

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch (err) {
    return res.status(401).json({
      message: "Invalid Token",
    });
  }

  const userId = decoded.id;
  const posts = await postModel.find({ user: userId });

  if (!posts) {
    return res.status(404).json({
      message: "No Posts Found!",
    });
  }

  return res.status(200).json({
    message: "Posts fetched successfully",
    posts,
  });
};

const getPostDetails = async (req, res) => {
  const token = req.cookies.token;

  if (!token) {
    return res.status(403).json({
      message: "Unauthorized Access",
    });
  }

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch (err) {
    return res.status(401).json({
      message: "Invalid Token",
    });
  }

  const userId = decoded.id;
  const postId = req.params.postId;

  const post = await postModel.findById(postId);
  if (!post) {
    return res.status(404).json({
      message: "Post not found",
    });
  }

  const isValidUser = post.user.toString() === userId;
  if (!isValidUser) {
    return res.status(403).json({
      message: "Forbidden Access",
    });
  }

  return res.status(200).json({
    message: "Post Details Fetched Successfully",
    post,
  });
};

module.exports = { createPost, getPosts, getPostDetails };
