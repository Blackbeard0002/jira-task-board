import express from "express";
import authRoutes from "./routes/authRoutes";
import { authenticate } from "./middlewares/authMiddleware";
import projectRoutes from "./routes/projectRoutes";
import columnRoutes from "./routes/columnRoutes";
import taskRoutes from "./routes/taskRoutes";
import auditRoutes from "./routes/auditRoutes";
import commentRoutes from "./routes/commentRoutes";
import notificationRoutes from "./routes/notificationRoutes";

const app = express();
app.use(express.json());

app.get("/", (req, res) => {
    res.send("Backend running");
});

app.listen(5000, () => {
    console.log("Server running on port 5000");
});

app.use("/auth", authRoutes);
app.get("/protected", authenticate, (req, res) => {
    res.json({
        message: "You accessed a protected route",
    });
});
app.use("/projects", projectRoutes);
app.use("/columns", columnRoutes);
app.use("/tasks", taskRoutes);
app.use("/audit", auditRoutes);
app.use("/comments", commentRoutes);
app.use("/notifications", notificationRoutes);