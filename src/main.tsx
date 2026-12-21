import React from "react";
import ReactDOM from "react-dom/client";
import "@fontsource/im-fell-english-sc/latin-400.css";
import "@fontsource/crimson-pro/latin-400.css";
import "@fontsource/crimson-pro/latin-400-italic.css";
import "@fontsource/crimson-pro/latin-500.css";
import "@fontsource/crimson-pro/latin-600.css";
import "@fontsource/crimson-pro/latin-700.css";
import "@fontsource/crimson-pro/latin-ext-400.css";
import "@fontsource/crimson-pro/latin-ext-400-italic.css";
import "@fontsource/crimson-pro/latin-ext-500.css";
import "@fontsource/crimson-pro/latin-ext-600.css";
import "@fontsource/crimson-pro/latin-ext-700.css";
import "@fontsource/cinzel/latin-500.css";
import "@fontsource/cinzel/latin-600.css";
import "@fontsource/cinzel/latin-ext-500.css";
import "@fontsource/cinzel/latin-ext-600.css";
import "@fontsource-variable/inter";
import App from "./App";
import { AppErrorBoundary } from "./ui/error-boundary";
import { LayoutGroup, MotionConfig } from "motion/react";
import "./styles.css";
import "./ui/experience.css";
import "./ui/redbook.css";
import "./ui/resolution.css";
import "./ui/tabletop.css";
import "./ui/decisions.css";
import "./ui/motion.css";
import "./ui/premium.css";
import "./ui/core-set.css";
import "./ui/fellowship-choices.css";
import "./ui/stats.css";
import "./ui/resolution-layout.css";
import "./ui/card-table.css";
import "./ui/fellowship-gallery.css";
import "./ui/adventure-atlas.css";
import "./ui/guide.css";
import "./ui/mobile.css";
import "./ui/game-theme.css";
import "./ui/dialog-theme.css";
import "./ui/collection-theme.css";
import "./ui/adventure-theme.css";
import "./ui/landing.css";
import "./ui/table-polish.css";
import "./ui/hand.css";
ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <MotionConfig reducedMotion="user">
      <LayoutGroup id="table">
        <AppErrorBoundary>
          <App />
        </AppErrorBoundary>
      </LayoutGroup>
    </MotionConfig>
  </React.StrictMode>,
);
