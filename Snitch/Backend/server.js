import app from "./src/app.js";
import connectDB from "./src/config/db.js";
import { config } from "./src/config/config.js";
import { cleanupExpiredPendingOrders } from "./src/controllers/order.controller.js";

const port = config.PORT || 3000;

try {
  await connectDB();

  cleanupExpiredPendingOrders();
  setInterval(cleanupExpiredPendingOrders, 60 * 1000);

  app.listen(port, () => {
    console.log(`Server listening on port ${port}`);
  });
} catch (error) {
  console.error("Failed to start server:", error);
  process.exit(1);
}
