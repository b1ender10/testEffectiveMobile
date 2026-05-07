import type { Request, Response } from "express";
import type { ZodSchema } from "zod";
import { AppError } from "../../common/errors";
import * as authService from "./auth.service";
import { loginBodySchema, registerBodySchema } from "./auth.dto";

function parseBody<T>(schema: ZodSchema<T>, req: Request): T {
  const r = schema.safeParse(req.body);
  if (!r.success) {
    const msg = r.error.flatten().fieldErrors;
    throw new AppError(400, JSON.stringify(msg));
  }
  return r.data;
}

export async function register(req: Request, res: Response) {
  const body = parseBody(registerBodySchema, req);
  const out = await authService.register(body);
  res.status(201).json(out);
}

export async function login(req: Request, res: Response) {
  const body = parseBody(loginBodySchema, req);
  const out = await authService.login(body);
  res.json(out);
}
