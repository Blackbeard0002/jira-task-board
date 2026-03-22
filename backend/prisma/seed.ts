// run with: npx prisma db seed  (creates the global admin account so someone can make projects)
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

/** Defaults match `tests/globalAdminCredentials.ts` for local + CI. */
const email =
    process.env.GLOBAL_ADMIN_EMAIL ??
    process.env.TEST_GLOBAL_ADMIN_EMAIL ??
    "global-admin@test.jira";
const password =
    process.env.GLOBAL_ADMIN_PASSWORD ??
    process.env.TEST_GLOBAL_ADMIN_PASSWORD ??
    "TestGlobalAdmin!1";

async function main() {
    const hashedPassword = await bcrypt.hash(password, 10);
    // upsert = create if missing else update (nice for rerunning seed)
    await prisma.user.upsert({
        where: { email },
        create: {
            email,
            name: "Global Admin",
            password: hashedPassword,
            role: "ADMIN",
        },
        update: {
            role: "ADMIN",
            password: hashedPassword,
        },
    });
}

main()
    .then(() => {
        console.log("Seed: global admin ready:", email);
    })
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
