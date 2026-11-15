const userModel = require("../models/user.model");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const redis = require("../config/cache");

async function register(req, res) {
  const { name, email, password } = req.body;

  const isAlreadyRegistered = await userModel.findOne({
    email,
  });

  if (isAlreadyRegistered) {
    return res.status(400).json({
      message: "User already exists with this email",
    });
  }

  const hash = await bcrypt.hash(password, 10);

  const user = await userModel.create({
    name,
    email,
    password: hash,
  });

  const token = jwt.sign(
    { id: user._id, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: "3d" },
  );

  res.cookie("token", token);

  return res.status(201).json({
    message: "User registered successfully",
    user: {
      id: user._id,
      email: user.email,
      name: user.name,
    },
  });
}

async function login(req, res) {
  const { email, password } = req.body;

  const user = await userModel.findOne({ email }).select("+password");

  if (!user) {
    return res.send(400).json({
      message: "Invalid Credentials",
    });
  }

  const isPasswordVaild = await bcrypt.compare(password, user.password);

  if (!isPasswordVaild) {
    return res.status(400).json({
      message: "Invalid Credentials",
    });
  }

  const token = jwt.sign(
    { id: user._id, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: "3d" },
  );

  res.cookie("token", token);

  res.status(200).json({
    message: "User logged in successfully",
    user: {
      id: user._id,
      email: user.email,
    },
  });
}

async function getMe(req, res) {
  const user = await userModel.findById(req.user.id);

  return res.status(200).json({
    message: "User fetched successfully",
    user,
  });
}

async function logout(req, res) {
  const token = req.cookies.token;
  res.clearCookie("token");

  redis.set(token, Date.now().toString(), "EX", 60 * 60 * 72);

  res.status(200).json({
    message: "Logged out successfully",
  });
}

module.exports = { register, login, logout, getMe };
