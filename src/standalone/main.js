/** Browser entrypoint for the standalone local desktop app. */
import { createRoot } from "react-dom/client";
import { h } from "../client/react.js";
import { App } from "./App.js";

const container = document.getElementById("root");
if (container !== null) {
  createRoot(container).render(h(App));
}
