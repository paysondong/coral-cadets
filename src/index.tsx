import React from "react";
import ReactDOM from "react-dom/client";
import "./index.css";
import reportWebVitals from "./reportWebVitals";
import Reef from "./game/reef/Reef";

const SecondaryRoutes = React.lazy(() => import("./SecondaryRoutes"));
const root = ReactDOM.createRoot(document.getElementById("root") as HTMLElement);
const legacy =
  window.location.protocol !== "file:" &&
  (window.location.search === "?classic" ||
    /^\/(classic|signin|register)\/?$/.test(window.location.pathname));

root.render(
  legacy ? (
    <React.Suspense fallback={null}>
      <SecondaryRoutes />
    </React.Suspense>
  ) : (
    <Reef />
  ),
);

reportWebVitals();
