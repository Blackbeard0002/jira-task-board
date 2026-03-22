// teaches typescript that req.user exists after authenticate middleware
import { GlobalRole } from "@prisma/client";

declare global {
    namespace Express {
        interface Request {
            user?: {
                userId: string;
                role: GlobalRole;
            };
        }
    }
}