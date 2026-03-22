// pulls DATABASE_URL and jwt secrets from .env (i was confused why env was empty before i added this)
import "dotenv/config";
import express from "express";
import authRoutes from "./routes/authRoutes";
import boardRoutes from "./routes/boardRoutes";
import { authenticate } from "./middlewares/authMiddleware";
import projectRoutes from "./routes/projectRoutes";
import columnRoutes from "./routes/columnRoutes";
import taskRoutes from "./routes/taskRoutes";
import auditRoutes from "./routes/auditRoutes";
import commentRoutes from "./routes/commentRoutes";
import notificationRoutes from "./routes/notificationRoutes";
import userRoutes from "./routes/userRoutes";
import cookieParser from "cookie-parser";

const app = express();
app.use(express.json());
app.use(cookieParser()); // login puts jwt in a cookie so we need this

if (process.env.NODE_ENV !== "test") {
    app.listen(5000, () => {
        console.log("Server running on port 5000");
    });
}

// rest of the routes — each folder is basically one "feature"
app.use("/auth", authRoutes);
app.get("/protected", authenticate, (req, res) => {
    res.json({
        message: "You accessed a protected route",
    });
});
app.use("/projects", projectRoutes);
app.use("/boards", boardRoutes);
app.use("/columns", columnRoutes);
app.use("/tasks", taskRoutes);
app.use("/audit", auditRoutes);
app.use("/comments", commentRoutes);
app.use("/notifications", notificationRoutes);
app.use("/users", userRoutes);

app.get("/", (req, res) => {
    res.send("Backend running");
});

export default app;