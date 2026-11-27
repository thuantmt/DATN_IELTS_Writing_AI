import { createRoot } from "react-dom/client";
import { HashRouter } from "react-router-dom";
import { SessionProvider } from "./shared/api/session";
import App from "./app/App";
import "./styles.css";
createRoot(document.getElementById("root")!).render(
  <SessionProvider>
    <HashRouter>
      <App />
    </HashRouter>
  </SessionProvider>,
);
