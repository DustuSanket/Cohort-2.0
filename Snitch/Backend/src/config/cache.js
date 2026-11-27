import Redis from "ioredis";
import { config } from "./config.js";

const redis = new Redis({
  host: config.REDIS_HOST,
  port: config.REDIS_PORT,
  password: config.REDIS_PASSWORD,
});

redis.on("connect", () => {
  console.log("Server is connected to Redis");
});

redis.on("error", (err) => {
  console.log("Error connecting to Redis server", err);
});

export default redis;
