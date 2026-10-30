const multer = require("multer");
const ImageKit = require("@imagekit/nodejs");
const { toFile } = require("@imagekit/nodejs");
const postModel = require("../models/post.model");
const likeModel = require("../models/like.model");

const upload = multer({ storage: multer.memoryStorage() });
const imageKit = new ImageKit({
  privatekey: process.env.IMAGEKIT_PRIVATE_KEY,
});

const createPost = async (req, res) => {
  const userId = req.user.id;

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
  const userId = req.user.id;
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
  const userId = req.user.id;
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

async function likePost(req, res) {
  const username = req.user.username;
  const postId = req.params.postId;

  const post = await postModel.findById(postId);

  if (!post) {
    return res.status(404).json({
      message: "Post Not Found!",
    });
  }

  const like = await likeModel.create({
    post: postId,
    user: username,
  });
  return res.status(200).json({
    message: `Post liked successfully`,
  });
}

async function unlikePost(req, res) {
  const username = req.user.username;
  const postId = req.params.postId;

  const isLiked = await likeModel.findOne({
    post: postId,
    user: username,
  });

  if (!isLiked) {
    return res.status(400).json({
      message: "Post isn't liked at the first place",
    });
  }

  await likeModel.findOneAndDelete({ _id: isLiked._id });
  return res.status(200).json({
    message: `Post Unliked successfully`,
  });
}

async function getFeed(req, res) {
  const user = req.user;

  const posts = await Promise.all(
    (await postModel.find().sort({ _id: -1 }).populate("user").lean()).map(
      async (post) => {
        const isLiked = await likeModel.findOne({
          user: user.username,
          post: post._id,
        });

        post.isLiked = !!isLiked;

        return post;
      },
    ),
  );

  res.status(200).json({
    message: "Posts fetched successfully",
    posts,
  });
}

module.exports = {
  createPost,
  getPosts,
  getPostDetails,
  likePost,
  unlikePost,
  getFeed,
};
