import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import "@uppy/core/css/style.min.css";
import "@uppy/dashboard/css/style.min.css";

// Set default zoom to 75% on initial page load
if (document.body.style.zoom === '') {
  document.body.style.zoom = '75%';
}

createRoot(document.getElementById("root")!).render(<App />);
