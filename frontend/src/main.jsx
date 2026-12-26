import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "./index.css";
import App from "./App.jsx";
import AuthContext from "./context/AuthContext.jsx";
import ListingContext from "./context/ListingContext.jsx";
import UserContext from "./context/userContext.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <AuthContext>
        <ListingContext>
          <UserContext>
            <App />
          </UserContext>
        </ListingContext>
      </AuthContext>
    </BrowserRouter>
  </StrictMode>,
);
