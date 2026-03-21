import express from "express";
import authRoutes from "./routes/authRoutes";
import { authenticate } from "./authMiddleware";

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