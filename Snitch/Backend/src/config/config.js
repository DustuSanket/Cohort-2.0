import "dotenv/config";

const requiredVars = [
  "MONGO_URI",
  "JWT_SECRET",
  "GOOGLE_CLIENT_ID",
  "GOOGLE_CLIENT_SECRET",
  "IMAGEKIT_PRIVATE_KEY",
  "REDIS_PORT",
  "REDIS_HOST",
  "REDIS_PASSWORD",
  "NODE_ENV",
  "CASHFREE_APP_ID",
  "CASHFREE_SECRET_KEY",
  "RAZORPAY_KEY_ID",
  "RAZORPAY_SECRET",
  "RAZORPAY_WEBHOOK_SECRET",
];

for (const key of requiredVars) {
  if (!process.env[key]) {
    throw new Error(`${key} is not defined in environment variables`);
  }
}

const isProd = process.env.NODE_ENV.toUpperCase() === "PRODUCTION";

if (isProd && !process.env.CLIENT_URL) {
  throw new Error("CLIENT_URL is not defined in environment variables");
}

export const config = {
  NODE_ENV: process.env.NODE_ENV.toUpperCase(),

  PORT: process.env.PORT || 3000,
  MONGO_URI: process.env.MONGO_URI,
  JWT_SECRET: process.env.JWT_SECRET,

  GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID,
  GOOGLE_CLIENT_SECRET: process.env.GOOGLE_CLIENT_SECRET,

  IMAGEKIT_PRIVATE_KEY: process.env.IMAGEKIT_PRIVATE_KEY,

  REDIS_PORT: process.env.REDIS_PORT,
  REDIS_HOST: process.env.REDIS_HOST,
  REDIS_PASSWORD: process.env.REDIS_PASSWORD,

  CASHFREE_ENV: process.env.CASHFREE_ENV || "SANDBOX",
  CASHFREE_URL:
    process.env.CASHFREE_ENV?.toUpperCase() === "PRODUCTION"
      ? "https://api.cashfree.com/pg"
      : "https://sandbox.cashfree.com/pg",
  CASHFREE_APP_ID: process.env.CASHFREE_APP_ID,
  CASHFREE_SECRET_KEY: process.env.CASHFREE_SECRET_KEY,

  RAZORPAY_KEY_ID: process.env.RAZORPAY_KEY_ID,
  RAZORPAY_SECRET: process.env.RAZORPAY_SECRET,
  RAZORPAY_WEBHOOK_SECRET: process.env.RAZORPAY_WEBHOOK_SECRET,

  CLIENT_URL: isProd ? process.env.CLIENT_URL : "http://localhost:5173",
};
