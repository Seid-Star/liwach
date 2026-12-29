import express from "express";
import { router } from "./routes.js";

export const app = express();

app.disable("x-powered-by");
app.use(express.json({ limit: "1mb" }));
app.use("/api/v1", router);
