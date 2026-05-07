import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

async function main() {
  const email = "admin@example.com";
  const exists = await prisma.user.findUnique({ where: { email } });
  if (exists) return;
  const password = await bcrypt.hash("admin12345", 10);
  await prisma.user.create({
    data: {
      fullName: "Администратор",
      dateOfBirth: new Date("1990-01-01"),
      email,
      password,
      role: "admin",
    },
  });
  console.log("Seed: admin created", email);
}

main()
  .finally(() => prisma.$disconnect());
