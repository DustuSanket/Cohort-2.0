import { createBrowserRouter } from "react-router";
import Register from "../features/auth/pages/Register.jsx";
import Login from "../features/auth/pages/Login.jsx";
import Protected from "../features/auth/components/Protected.jsx";
import GuestOnly from "../features/auth/components/GuestOnly.jsx";
import Home from "../features/product/pages/Home.jsx";
import Product from "../features/product/pages/Product.jsx";
import AppLayout from "./AppLayout.jsx";
import Cart from "../features/cart/pages/Cart.jsx";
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
    ],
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
    ],
  },
]);
