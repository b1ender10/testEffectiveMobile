import type { Request, Response } from "express";
import { AppError } from "../../common/errors";
import * as userService from "./user.service";

function idParam(req: Request): string {
  const id = req.params.id;
  if (typeof id !== "string" || !id) throw new AppError(400, "Некорректный ID");
  return id;
}

function actor(req: Request) {
  const a = req.auth;
  if (!a) throw new AppError(401, "Unauthorized");
  return a;
}

export async function getById(req: Request, res: Response) {
  const { userId, role } = actor(req);
  const u = await userService.getById(idParam(req), role, userId);
  res.json(u);
}

export async function list(req: Request, res: Response) {
  actor(req);
  const users = await userService.listAll();
  res.json(users);
}

export async function block(req: Request, res: Response) {
  const { userId, role } = actor(req);
  const u = await userService.blockUser(idParam(req), role, userId);
  res.json(u);
}
