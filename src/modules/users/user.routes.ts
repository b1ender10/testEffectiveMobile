import { Router } from "express";
import { authRequired } from "../../middleware/auth";
import { asyncHandler, requireAdmin } from "../../util/async-handler";
import * as c from "./user.controller";

export const usersRouter = Router();

usersRouter.use(authRequired);
usersRouter.get("/", requireAdmin, asyncHandler(c.list));
usersRouter.get("/:id", asyncHandler(c.getById));
usersRouter.patch("/:id/block", asyncHandler(c.block));
