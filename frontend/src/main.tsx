/// <reference types="vite/client" />
import { createRoot } from "react-dom/client";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { SessionProvider } from "./shared/api/session";
import App from "./app/App";
import "./styles.css";
const basename = import.meta.env.BASE_URL;
function upgradeLegacyUrl() {
  const { hash, pathname, origin } = window.location;
  const base = basename.replace(/\/$/, "");
  if ((pathname !== base && pathname !== base + "/") || !hash.startsWith("#/")) return;
  const target = new URL(origin + base + hash.slice(1));
  if (target.pathname !== base && !target.pathname.startsWith(base + "/")) return;
  history.replaceState(history.state, "", target);
}
upgradeLegacyUrl();
window.addEventListener("popstate", upgradeLegacyUrl);
const router = createBrowserRouter([{path: "*", element: <App/>}], { basename });
createRoot(document.getElementById("root")!).render(
  <SessionProvider>
    <RouterProvider router={router}/>
  </SessionProvider>,
);
