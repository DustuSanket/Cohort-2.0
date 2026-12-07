import { config } from "./config/config.js";
import cookieParser from "cookie-parser";
import express from "express";
import cors from "cors";
import morgan from "morgan";
import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import authRouter from "./routes/auth.route.js";
import productRouter from "./routes/product.route.js";
import categoryRouter from "./routes/category.route.js";
import variantRouter from "./routes/variant.product.route.js";
import cartRouter from "./routes/cart.route.js";
import wishlistRouter from "./routes/wishlist.route.js";
import addressRouter from "./routes/address.route.js";
import reviewRouter from "./routes/review.route.js";
import orderRouter from "./routes/order.route.js";
import paymentRouter from "./routes/payment.route.js";

const app = express();

const clientUrl = (config.CLIENT_URL || "http://localhost:5173").replace(
  /\/$/,
  "",
);

app.set("trust proxy", 1);
app.use(morgan("dev"));

app.use("/api/payments/webhook", express.raw({ type: "application/json" }));

app.use(express.json());
app.use(cookieParser());
app.use(
  cors({
    origin: clientUrl,
    credentials: true,
    methods: ["GET", "POST", "DELETE", "PATCH", "OPTIONS"],
  }),
);
app.use(passport.initialize());

passport.use(
  new GoogleStrategy(
    {
      clientID: config.GOOGLE_CLIENT_ID,
      clientSecret: config.GOOGLE_CLIENT_SECRET,
      callbackURL: `${clientUrl}/api/auth/google/callback`,
      proxy: true,
    },
    (_, __, profile, done) => {
      return done(null, profile);
    },
  ),
);

// ROUTES:---
app.use("/api/auth", authRouter);
app.use("/api/products/variants", variantRouter);
app.use("/api/products", productRouter);
app.use("/api/category", categoryRouter);
app.use("/api/cart", cartRouter);
app.use("/api/wishlist", wishlistRouter);
app.use("/api/addresses", addressRouter);
app.use("/api/orders", orderRouter);
app.use("/api/payments", paymentRouter);
app.use("/api/reviews", reviewRouter);

// ------------HEALTH CHECK ROUTE------------
app.get("/api/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});

export default app;
