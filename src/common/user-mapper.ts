import type { User } from "@prisma/client";

export type SafeUser = Omit<User, "password">;

export function toSafeUser(user: User): SafeUser {
  const { password: _p, ...rest } = user;
  return rest;
}
