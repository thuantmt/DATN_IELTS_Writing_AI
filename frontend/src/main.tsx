import { createRoot } from "react-dom/client";
import { createHashRouter, RouterProvider } from "react-router-dom";
import { SessionProvider } from "./shared/api/session";
import App from "./app/App";
import "./styles.css";
const router = createHashRouter([{path: "*", element: <App/>}]);
createRoot(document.getElementById("root")!).render(
  <SessionProvider>
    <RouterProvider router={router}/>
  </SessionProvider>,
);
