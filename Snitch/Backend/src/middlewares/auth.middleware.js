import jwt from "jsonwebtoken";
import { config } from "./../config/config.js";
import userModel from "./../models/user.model.js";
import redis from "./../config/cache.js";

export const identifyUser = async (req, res, next) => {
  const token = req.cookies.token;

  if (!token) {
    return res.status(401).json({
      message: "Unauthorized access",
      success: false,
    });
  }
  const isTokenBlacklisted = await redis.get(token);

  if (isTokenBlacklisted) {
    return res.status(401).json({
      message: "Invalid Token",
    });
  }

  try {
    const decoded = jwt.verify(token, config.JWT_SECRET);
    const user = await userModel.findOne({
      _id: decoded.id,
      role: decoded.role,
    });

    req.user = user;
    next();
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: "Server Failure",
    });
  }
};

export const identifySeller = async (req, res, next) => {
  const token = req.cookies.token;

  if (!token) {
    return res.status(401).json({
      message: "Unauthorized access",
      success: false,
    });
  }
  const isTokenBlacklisted = await redis.get(token);

  if (isTokenBlacklisted) {
    return res.status(401).json({
      message: "Invalid Token",
    });
  }

  try {
    const decoded = jwt.verify(token, config.JWT_SECRET);
    if (decoded.role == "Buyer") {
      return res.status(401).json({
        message: "Forbidden Access",
        success: false,
      });
    }
    const user = await userModel.findOne({
      _id: decoded.id,
      role: decoded.role,
    });

    req.user = user;
    next();
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: "Server Failure",
    });
  }
};
