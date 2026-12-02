import React, { useEffect } from "react";
import { RouterProvider } from "react-router";
import { routes } from "./app.routes.jsx";
import { useAuth } from "../features/auth/hooks/useAuth.js";
import { useCart } from "../features/cart/hooks/useCart.js";

const App = () => {
  const { handleGetMe } = useAuth();
  useEffect(() => {
    handleGetMe();
  }, []);

  return <RouterProvider router={routes} />;
};

export default App;
