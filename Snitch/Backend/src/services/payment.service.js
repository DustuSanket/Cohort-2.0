import { Cashfree, CFEnvironment } from "cashfree-pg";
import { config } from "./../config/config.js";

const cashfree = new Cashfree(
  CFEnvironment.SANDBOX,
  config.CASHFREE_APP_ID,
  config.CASHFREE_SECRET_KEY,
);

export const createOrder = async (orderData) => {
  try {
    const request = {
      order_id: orderData.orderId,
      order_amount: orderData.amount,
      order_currency: "INR",

      customer_details: {
        customer_id: orderData.customerId,
        customer_name: orderData.customerName,
        customer_email: orderData.customerEmail,
        customer_phone: orderData.customerPhone,
      },

      order_meta: {
        return_url: orderData.returnUrl,
      },
    };

    const response = await cashfree.PGCreateOrder(request);

    return response.data;
  } catch (error) {
    console.error(
      "Cashfree Create Order Error:",
      error.response?.data || error.message,
    );

    throw error;
  }
};

export const verifyOrder = async (orderId) => {
  try {
    const response = await cashfree.PGFetchOrder(orderId);

    return response.data;
  } catch (error) {
    console.error(
      "Cashfree Verify Order Error:",
      error.response?.data || error.message,
    );

    throw error;
  }
};
