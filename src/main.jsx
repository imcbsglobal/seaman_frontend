import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import { preloadPage } from "./features/registry";
import "./index.css";

// Download a deep-linked page while the session initializes.
preloadPage(window.location.pathname);

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);