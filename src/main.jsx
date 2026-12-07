import "@fontsource-variable/inter";
import { createRoot } from "react-dom/client";
import App from "./pages/App";
import "./style.css";
createRoot(document.getElementById("root")).render(<App />);

if (import.meta.env.PROD && "serviceWorker" in navigator) {
  navigator.serviceWorker.register(import.meta.env.BASE_URL + "sw.js").catch((error) => {
    console.warn("Не удалось включить автономный режим", error);
  });
}
