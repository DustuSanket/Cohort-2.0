import { createBrowserRouter } from "react-router";
import Register from "../features/auth/pages/Register.jsx";
import Login from "../features/auth/pages/Login.jsx";
import Protected from "../features/auth/components/Protected.jsx";
import GuestOnly from "../features/auth/components/GuestOnly.jsx";
import Home from "../features/product/pages/Home.jsx";
import Product from "../features/product/pages/Product.jsx";
import AppLayout from "./AppLayout.jsx";
import Cart from "../features/cart/pages/Cart.jsx";
import Wishlist from "../features/wishlist/pages/Wishlist.jsx";
import Addresses from "../features/address/pages/Addresses.jsx";
import SellerDashboard from "../features/product/pages/SellerDashboard.jsx";
import SellerInventory from "../features/product/pages/SellerInventory.jsx";
import CreateProduct from "../features/product/pages/CreateProduct.jsx";
import EditProductDetails from "../features/product/pages/EditProductDetails.jsx";
import SellerEditProductVariants from "../features/product/pages/SellerEditProductVariants.jsx";
import ProductPreview from "../features/product/pages/ProductPreview.jsx";
import ViewAllCategories from "../features/category/pages/ViewAllCategories.jsx";
import SellerCategories from "../features/category/pages/SellerCategories.jsx";
import CreateCategory from "../features/category/pages/CreateCategory.jsx";
import TransferCategoryProducts from "../features/category/pages/TransferCategoryProducts.jsx";
import SellerOrders from "../features/order/pages/SellerOrders.jsx";
import SellerOrderDetails from "../features/order/pages/SellerOrderDetails.jsx";
import SellerEditOrderDetails from "../features/order/pages/SellerEditOrderDetails.jsx";
import SellerReviews from "../features/review/pages/SellerReviews.jsx";
import Checkout from "../features/payment/pages/Checkout.jsx";
import Order from "../features/order/pages/Order.jsx";
import PaymentVerification from "../features/payment/pages/PaymentVerification.jsx";
import OrderConfirmation from "../features/order/pages/OrderConfirmation.jsx";
import YourOrders from "../features/order/pages/YourOrders.jsx";
import OrderDetails from "../features/order/pages/OrderDetails.jsx";
import SellerPayments from "../features/payment/pages/SellerPayments.jsx";
import ProfilePage from "../features/profile/pages/ProfilePage.jsx";

export const routes = createBrowserRouter([
  {
    element: <AppLayout />,
    children: [
      {
        path: "/",
        element: <Home />,
      },
      {
        path: "/product/:slug",
        element: <Product />,
      },
      {
        path: "/cart",
        element: <Cart />,
      },
      {
        path: "/wishlist",
        element: <Wishlist />,
      },
      {
        path: "/addresses",
        element: <Addresses />,
      },
      {
        path: "/orders",
        element: <YourOrders />,
      },
      {
        path: "/orders/:orderId",
        element: <OrderDetails />,
      },
      {
        path: "/profile",
        element: (
          <Protected role={null}>
            <ProfilePage />
          </Protected>
        ),
      },
    ],
  },
  {
    path: "/checkout",
    element: <Checkout />,
  },
  {
    path: "/order",
    element: <Order />,
  },
  {
    path: "/checkout/verify",
    element: <PaymentVerification />,
  },
  {
    path: "/orders/:orderId/confirmation",
    element: <OrderConfirmation />,
  },
  {
    path: "/register",
    element: (
      <GuestOnly>
        <Register />
      </GuestOnly>
    ),
  },
  {
    path: "/login",
    element: (
      <GuestOnly>
        <Login />
      </GuestOnly>
    ),
  },
  {
    path: "/seller",
    children: [
      {
        path: "/seller/dashboard",
        element: (
          <Protected role="Seller">
            <SellerDashboard />
          </Protected>
        ),
      },
      {
        path: "/seller/inventory",
        element: (
          <Protected role="Seller">
            <SellerInventory />
          </Protected>
        ),
      },
      {
        path: "/seller/create-product",
        element: (
          <Protected role="Seller">
            <CreateProduct />
          </Protected>
        ),
      },
      {
        path: "/seller/product/:slug",
        element: (
          <Protected role="Seller">
            <ProductPreview />
          </Protected>
        ),
      },
      {
        path: "/seller/edit-product/:slug",
        element: (
          <Protected role="Seller">
            <EditProductDetails />
          </Protected>
        ),
      },
      {
        path: "/seller/edit-product/:slug/variants",
        element: (
          <Protected role="Seller">
            <SellerEditProductVariants />
          </Protected>
        ),
      },
      {
        path: "/seller/categories",
        element: (
          <Protected role="Seller">
            <ViewAllCategories />
          </Protected>
        ),
      },
      {
        path: "/seller/categories/my",
        element: (
          <Protected role="Seller">
            <SellerCategories />
          </Protected>
        ),
      },
      {
        path: "/seller/categories/new",
        element: (
          <Protected role="Seller">
            <CreateCategory />
          </Protected>
        ),
      },
      {
        path: "/seller/categories/transfer",
        element: (
          <Protected role="Seller">
            <TransferCategoryProducts />
          </Protected>
        ),
      },
      {
        path: "/seller/orders",
        element: (
          <Protected role="Seller">
            <SellerOrders />
          </Protected>
        ),
      },
      {
        path: "/seller/orders/:orderId",
        element: (
          <Protected role="Seller">
            <SellerOrderDetails />
          </Protected>
        ),
      },
      {
        path: "/seller/orders/:orderId/edit",
        element: (
          <Protected role="Seller">
            <SellerEditOrderDetails />
          </Protected>
        ),
      },
      {
        path: "/seller/reviews",
        element: (
          <Protected role="Seller">
            <SellerReviews />
          </Protected>
        ),
      },
      {
        path: "/seller/payments",
        element: (
          <Protected role="Seller">
            <SellerPayments />
          </Protected>
        ),
      },
    ],
  },
]);
