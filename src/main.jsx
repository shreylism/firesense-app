import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import Login from "./Login.jsx";
import { isAdmin } from "./api.js";
import "./styles.css";

function Root() {
  const [entered, setEntered] = useState(() => isAdmin());
  return entered ? <App /> : <Login onEnter={() => setEntered(true)} />;
}

createRoot(document.getElementById("root")).render(<Root />);
