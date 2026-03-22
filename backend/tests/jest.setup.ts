// runs before each test file — makes sure global admin account exists in db
import bcrypt from "bcrypt";
import prisma from "../src/prisma";
import {
    GLOBAL_ADMIN_EMAIL,
    GLOBAL_ADMIN_PASSWORD,
} from "./globalAdminCredentials";

beforeAll(async () => {
    const hashedPassword = await bcrypt.hash(GLOBAL_ADMIN_PASSWORD, 10);
    await prisma.user.upsert({
        where: { email: GLOBAL_ADMIN_EMAIL },
        create: {
            email: GLOBAL_ADMIN_EMAIL,
            name: "Global Admin",
            password: hashedPassword,
            role: "ADMIN",
        },
        update: {
            role: "ADMIN",
            password: hashedPassword,
        },
    });
});
