import { PrismaClient } from "@prisma/client";

// one db client for the whole app (prisma docs say dont make tons of these)
const prisma = new PrismaClient();

export default prisma;