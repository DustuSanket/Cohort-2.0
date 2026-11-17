import { RouterProvider } from "react-router";
import { router } from "./app.routes.jsx";
import { useAuth } from "../features/auth/hooks/useAuth.js";
import { useEffect } from "react";
// Trimeric...
const App = () => {
  const auth = useAuth();

  useEffect(() => {
    auth.getMeHandler();
  }, []);

  return <RouterProvider router={router} />;
};

export default App;
