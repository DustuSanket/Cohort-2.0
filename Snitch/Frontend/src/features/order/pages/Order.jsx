import Checkout from "../../payment/pages/Checkout.jsx";

/**
 * Order page (/order) delegating directly to Checkout to avoid duplication.
 */
const Order = () => {
  return <Checkout />;
};

export default Order;
