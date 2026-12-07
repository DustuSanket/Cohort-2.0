import "dotenv/config";

if (!process.env.MONGO_URI) {
  throw new Error("MONGO_URI is not defined in environment variables");
}

if (!process.env.PORT) {
  throw new Error("PORT is not defined in environment variables");
}

if (!process.env.JWT_SECRET) {
  throw new Error("JWT_SECRET is not defined in environment variables");
}

if (!process.env.GOOGLE_CLIENT_ID) {
  throw new Error("GOOGLE_CLIENT_ID is not defined in environment variables");
}

if (!process.env.GOOGLE_CLIENT_SECRET) {
  throw new Error(
    "GOOGLE_CLIENT_SECRET is not defined in environment variables",
  );
}

if (!process.env.IMAGEKIT_PRIVATE_KEY) {
  throw new Error(
    "IMAGEKIT_PRIVATE_KEY is not defined in environment variables",
  );
}

if (!process.env.REDIS_PORT) {
  throw new Error("REDIS_PORT is not defined in environment variables");
}

if (!process.env.REDIS_HOST) {
  throw new Error("REDIS_HOST is not defined in environment variables");
}

if (!process.env.REDIS_PASSWORD) {
  throw new Error("REDIS_PASSWORD is not defined in environment variables");
}

if (!process.env.NODE_ENV) {
  throw new Error("NODE_ENV is not defined in environment variables");
}

if (!process.env.CASHFREE_APP_ID) {
  throw new Error("CASHFREE_APP_ID is not defined in environment variables");
}

if (!process.env.CASHFREE_SECRET_KEY) {
  throw new Error(
    "CASHFREE_SECRET_KEY is not defined in environment variables",
  );
}

if (!process.env.RAZORPAY_KEY_ID) {
  throw new Error("RAZORPAY_KEY_ID is not defined in environment variables");
}

if (!process.env.RAZORPAY_SECRET) {
  throw new Error("RAZORPAY_SECRET is not defined in environment variables");
}

if (!process.env.RAZORPAY_WEBHOOK_SECRET) {
  throw new Error(
    "RAZORPAY_WEBHOOK_SECRET is not defined in environment variables",
  );
}

if (!process.env.CLIENT_URL) {
  throw new Error("CLIENT_URL is not defined in environment variables");
}

export const config = {
  NODE_ENV: process.env.NODE_ENV.toUpperCase(),

  PORT: process.env.PORT,
  MONGO_URI: process.env.MONGO_URI,
  JWT_SECRET: process.env.JWT_SECRET,

  GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID,
  GOOGLE_CLIENT_SECRET: process.env.GOOGLE_CLIENT_SECRET,

  IMAGEKIT_PRIVATE_KEY: process.env.IMAGEKIT_PRIVATE_KEY,

  REDIS_PORT: process.env.REDIS_PORT,
  REDIS_HOST: process.env.REDIS_HOST,
  REDIS_PASSWORD: process.env.REDIS_PASSWORD,

  CASHFREE_ENV: process.env.CASHFREE_ENV,
  CASHFREE_URL:
    process.env.NODE_ENV.toUpperCase() === "PRODUCTION"
      ? "https://api.cashfree.com/pg"
      : "https://sandbox.cashfree.com/pg",
  CASHFREE_APP_ID: process.env.CASHFREE_APP_ID,
  CASHFREE_SECRET_KEY: process.env.CASHFREE_SECRET_KEY,

  RAZORPAY_KEY_ID: process.env.RAZORPAY_KEY_ID,
  RAZORPAY_SECRET: process.env.RAZORPAY_SECRET,
  RAZORPAY_WEBHOOK_SECRET: process.env.RAZORPAY_WEBHOOK_SECRET,

  CLIENT_URL: process.env.CLIENT_URL,
};
