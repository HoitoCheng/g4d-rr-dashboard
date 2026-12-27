import { createRoot } from "react-dom/client";
import { HashRouter } from "react-router";
import App from "./App.tsx";
import CustomCursor from "./components/customCursor";
import "./i18n/config";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <HashRouter>
    <App />
    <CustomCursor />
  </HashRouter>
);
