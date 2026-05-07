import { Role } from "@prisma/client";
import { AppError, assert } from "../../common/errors";
import { toSafeUser } from "../../common/user-mapper";
import { prisma } from "../../lib/prisma";

function canAccessUser(actorRole: Role, actorId: string, targetId: string) {
  return actorRole === Role.admin || actorId === targetId;
}

export async function getById(targetId: string, actorRole: Role, actorId: string) {
  assert(canAccessUser(actorRole, actorId, targetId), 403, "Нет доступа к этому пользователю");
  const user = await prisma.user.findUnique({ where: { id: targetId } });
  assert(user, 404, "Пользователь не найден");
  return toSafeUser(user);
}

export async function listAll() {
  const users = await prisma.user.findMany({ orderBy: { createdAt: "desc" } });
  return users.map(toSafeUser);
}

export async function blockUser(targetId: string, actorRole: Role, actorId: string) {
  assert(canAccessUser(actorRole, actorId, targetId), 403, "Нет прав на блокировку этого пользователя");
  const user = await prisma.user.findUnique({ where: { id: targetId } });
  assert(user, 404, "Пользователь не найден");
  const updated = await prisma.user.update({
    where: { id: targetId },
    data: { isActive: false },
  });
  return toSafeUser(updated);
}
