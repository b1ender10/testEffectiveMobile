import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { Prisma, type Role } from "@prisma/client";
import { env } from "../../config/env";
import { AppError, assert } from "../../common/errors";
import { toSafeUser } from "../../common/user-mapper";
import { prisma } from "../../lib/prisma";
import type { LoginBody, RegisterBody } from "./auth.dto";

const SALT_ROUNDS = 10;

function signToken(userId: string, role: Role) {
  return jwt.sign({ sub: userId, role }, env.jwtSecret, { expiresIn: "7d" });
}

export async function register(data: RegisterBody) {
  const password = await bcrypt.hash(data.password, SALT_ROUNDS);
  try {
    const user = await prisma.user.create({
      data: {
        fullName: data.fullName,
        dateOfBirth: data.dateOfBirth,
        email: data.email.toLowerCase(),
        password,
        role: "user",
      },
    });
    const token = signToken(user.id, user.role);
    return { token, user: toSafeUser(user) };
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
      throw new AppError(409, "Email уже занят");
    }
    throw e;
  }
}

export async function login(data: LoginBody) {
  const user = await prisma.user.findUnique({ where: { email: data.email.toLowerCase() } });
  assert(user, 401, "Неверный email или пароль");
  const ok = await bcrypt.compare(data.password, user.password);
  assert(ok, 401, "Неверный email или пароль");
  assert(user.isActive, 403, "Учётная запись заблокирована");
  const token = signToken(user.id, user.role);
  return { token, user: toSafeUser(user) };
}
