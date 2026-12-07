import app from "./src/app.js";
import connectDB from "./src/config/db.js";
import { config } from "./src/config/config.js";
import { cleanupExpiredPendingOrders } from "./src/controllers/order.controller.js";

const isProd =
  config.NODE_ENV?.toUpperCase() === "PRODUCTION" ||
  Boolean(process.env.VERCEL);

try {
  await connectDB();

  if (!isProd) {
    cleanupExpiredPendingOrders();
    setInterval(cleanupExpiredPendingOrders, 60 * 1000);

    const port = config.PORT || 3000;
    app.listen(port, () => {
      console.log(`Server listening on port ${port}`);
    });
  }
} catch (error) {
  console.error("Failed to start server:", error);
  if (!isProd) process.exitCode = 1;
}

export default app;
