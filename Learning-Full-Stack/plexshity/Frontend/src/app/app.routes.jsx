import { createBrowserRouter } from "react-router";
import Home from "../features/auth/pages/Home.jsx";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <Home />,
  },
]);
