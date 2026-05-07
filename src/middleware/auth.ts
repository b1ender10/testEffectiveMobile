import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import type { Role } from "@prisma/client";
import { env } from "../config/env";
import { AppError } from "../common/errors";
import { prisma } from "../lib/prisma";

type JwtPayload = { sub: string; role: Role };

export async function authRequired(req: Request, _res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  const token = header?.startsWith("Bearer ") ? header.slice(7) : undefined;
  if (!token) return next(new AppError(401, "Unauthorized"));

  try {
    const payload = jwt.verify(token, env.jwtSecret) as JwtPayload;
    const row = await prisma.user.findUnique({
      where: { id: payload.sub },
      select: { id: true, role: true, isActive: true },
    });
    if (!row?.isActive) return next(new AppError(403, "Учётная запись заблокирована"));
    req.auth = { userId: row.id, role: row.role };
    next();
  } catch (e) {
    if (e instanceof AppError) return next(e);
    next(new AppError(401, "Invalid token"));
  }
}
