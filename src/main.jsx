import React from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { AppProvider } from "./ctx.jsx";
import App from "./App.jsx";
import "@fontsource-variable/manrope";
import "@fontsource-variable/space-grotesk";
import "./styles.css";

createRoot(document.getElementById("root")).render(
  <BrowserRouter><AppProvider><App /><Toaster position="bottom-center" /></AppProvider></BrowserRouter>
);
