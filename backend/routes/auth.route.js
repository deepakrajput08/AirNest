import express from "express";
import { login, logout, signUp } from "../controllers/auth.controller.js";

import loginLimit from "../middleware/loginLimit.js";

const authRouter = express.Router();

authRouter.post("/signup", signUp);
authRouter.post("/login", loginLimit, login);
authRouter.post("/logout", logout
);

export default authRouter;
