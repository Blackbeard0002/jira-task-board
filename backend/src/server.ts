import express from "express";
import authRoutes from "./routes/authRoutes";

const app = express();
app.use(express.json());

app.get("/", (req, res) => {
    res.send("Backend running");
});

app.listen(5000, () => {
    console.log("Server running on port 5000");
});

app.use("/auth", authRoutes);