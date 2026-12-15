import React from "react";
import Reef from "./game/reef/Reef";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import SignUp from "./game/SignUp";
import SignIn from "./game/SignIn";
import { GoogleOAuthProvider } from "@react-oauth/google";

const Game = React.lazy(() => import("./game/Game"));
const clientId = process.env.REACT_APP_GOOGLE_CLIENT_ID;
const oauthClient = clientId || "726356794954-9a5jbupct8timuemc39meojkdkul1afg.apps.googleusercontent.com";

export default function SecondaryRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/game" element={<Reef />} />
        <Route path="*" element={<Game />} />
        <Route
          path="/signin"
          element={
            <GoogleOAuthProvider clientId={oauthClient}>
              <SignIn />
            </GoogleOAuthProvider>
          }
        />
        <Route
          path="/register"
          element={
            <GoogleOAuthProvider clientId={oauthClient}>
              <SignUp />
            </GoogleOAuthProvider>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}
