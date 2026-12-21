import HomePage from "./routes/homePage/homePage";
import { Layout, RequireAuth } from "./routes/layout/layout";
import ListPage from "./routes/listPage/listPage";
import Login from "./routes/login/login";
import ProfilePage from "./routes/profilePage/profilePage";
import ProfileUpdatePage from "./routes/profileUpdatePage/profileUpdatePage";
import Register from "./routes/register/register";
import SinglePage from "./routes/singlePage/singlePage";
import NewPostPage from "./routes/newPostPage/newPostPage";
import EditPostPage from "./routes/editPostPage/editPostPage";
import ErrorPage, { NotFound } from "./routes/errorPage/ErrorPage";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { homePageLoader, listPageLoader, profilePageLoader, singlePageLoader } from "./lib/loaders";

// Created once, outside the component, as React Router recommends.
const router = createBrowserRouter([
  {
    path: "/",
    element: <Layout />,
    errorElement: <ErrorPage />,
    children: [
      {
        // A page that fails shows its error below the navigation bar.
        errorElement: <ErrorPage />,
        children: [
          { index: true, loader: homePageLoader, element: <HomePage /> },
          { path: "list", loader: listPageLoader, element: <ListPage /> },
          { path: ":id", loader: singlePageLoader, element: <SinglePage /> },
          { path: "login", element: <Login /> },
          { path: "register", element: <Register /> },
          {
            element: <RequireAuth />,
            children: [
              { path: "profile", loader: profilePageLoader, element: <ProfilePage /> },
              { path: "profile/update", element: <ProfileUpdatePage /> },
              { path: "add", element: <NewPostPage /> },
              { path: ":id/edit", loader: singlePageLoader, element: <EditPostPage /> },
            ],
          },
          { path: "*", element: <NotFound /> },
        ],
      },
    ],
  },
]);

function App() {
  return <RouterProvider router={router} />;
}

export default App;
