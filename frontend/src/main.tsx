import { createRoot } from "react-dom/client";
import { HashRouter } from "react-router-dom";
import { Provider } from "./shared/api/demoStore";
import App from "./app/App";
import "./styles.css";
createRoot(document.getElementById("root")!).render(
  <Provider>
    <HashRouter>
      <App />
    </HashRouter>
  </Provider>,
);
