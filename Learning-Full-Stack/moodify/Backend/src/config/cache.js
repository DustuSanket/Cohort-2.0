const Redis = require("ioredis");

const redis = new Redis({
  host: process.env.REDIS_HOST,
  port: process.env.REDIS_PORT,
  password: process.env.REDIS_PASSWORD,
});

redis.on("connect", () => {
  console.log("Server is connected to Redis");
});

redis.on("error", () => {
  console.log("Error connecting to Redis server");
});

module.exports = redis;
