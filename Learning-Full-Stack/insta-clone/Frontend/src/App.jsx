import { RouterProvider } from "react-router";
import { AppRouter } from "./app.routes.jsx";
import { AuthProvider } from "./features/auth/auth.context";
import { PostProvider } from "./features/post/post.context.jsx";
import "./features/shared/global.scss";
import "./features/shared/sidebar.scss";

const App = () => {
  return (
    <AuthProvider>
      <PostProvider>
        <RouterProvider router={AppRouter} />
      </PostProvider>
    </AuthProvider>
  );
};

export default App;
