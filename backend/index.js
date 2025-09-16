import express from "express";
import dotenv from "dotenv";
import connectDb from "./config/db.js";
import authRouter from "./routes/auth.routes.js";
import cors from "cors";
import cookieParser from "cookie-parser";
import userRouter from "./routes/user.routes.js";
import { geminiResponse } from "./gemini.js";
dotenv.config();
const app = express();

// middlewares
app.use(
  cors({
    origin: "https://virtualassistant-1-28ee.onrender.com", // frontend
    credentials: true,
  })
);
app.use(express.json());
app.use(cookieParser());

// routes
app.use("/api/auth", authRouter);
app.use("/api/user", userRouter);

const port = process.env.PORT || 8000;
app.listen(port, () => {
  connectDb();
  console.log(`✅ Server running on port ${port}`);
});
