import express, { type Express, type Request, type Response, type NextFunction } from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { randomUUID } from "crypto";
import router from "./routes/index.js";

const app: Express = express();

app.use(cors({ origin: true, credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use((_req: Request, res: Response, next: NextFunction) => {
  if (!_req.cookies["pylearn_session"]) {
    const sessionId = randomUUID();
    res.cookie("pylearn_session", sessionId, {
      httpOnly: true,
      maxAge: 365 * 24 * 60 * 60 * 1000,
      sameSite: "lax",
      secure: process.env["NODE_ENV"] === "production",
    });
    _req.cookies["pylearn_session"] = sessionId;
  }
  next();
});

app.use("/api", router);

export default app;
