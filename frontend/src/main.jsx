import "@fontsource/inter";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";
import { CandidateProvider } from "./context/CandidateContext";
import { ThemeProvider } from "./context/ThemeContext.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <ThemeProvider>
      <AuthProvider>
        <CandidateProvider>
          <App />
        </CandidateProvider>
      </AuthProvider>
    </ThemeProvider>
  </StrictMode>
);
