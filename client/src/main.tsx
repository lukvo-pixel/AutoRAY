import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import "@uppy/core/css/style.min.css";
import "@uppy/dashboard/css/style.min.css";

console.log("[MAIN] Starting React application");

// Set default zoom to 75% on initial page load
if (document.body.style.zoom === '') {
  document.body.style.zoom = '75%';
}

const rootElement = document.getElementById("root");
console.log("[MAIN] Root element:", rootElement);

if (rootElement) {
  console.log("[MAIN] Creating React root and rendering App");
  createRoot(rootElement).render(<App />);
  console.log("[MAIN] Render called");
} else {
  console.error("[MAIN] Root element not found!");
}
