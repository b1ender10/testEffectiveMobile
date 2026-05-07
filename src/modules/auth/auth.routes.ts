import { Router } from "express";
import { asyncHandler } from "../../util/async-handler";
import * as c from "./auth.controller";

export const authRouter = Router();

authRouter.post("/register", asyncHandler(c.register));
authRouter.post("/login", asyncHandler(c.login));
