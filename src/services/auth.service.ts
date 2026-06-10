import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

export function findAdminByEmail(email: string) {
  return prisma.user.findUnique({
    where: { email }
  });
}

export async function verifyAdminLogin(email: string, password: string) {
  const user = await findAdminByEmail(email);

  if (!user || user.role !== "ADMIN") {
    return null;
  }

  return (await bcrypt.compare(password, user.password)) ? user : null;
}
