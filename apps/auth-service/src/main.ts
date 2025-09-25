import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { errorMiddleware } from "@packages/error-handler/error-middleware";
// Routes
import router from "./routes/auth.router";
import swaggerUi from "swagger-ui-express";
const swaggerDoc = require("./assets/swagger-output.json");

const PORT = process.env.PORT ? Number(process.env.PORT) : 6001;
const app = express();
app.use(
  cors({
    origin: ["http://localhost:3000"],
    allowedHeaders: ["Authorization", "Content-Type"],
    credentials: true,
  })
);
app.use(express.json());
app.use(cookieParser());
app.use("/api", router);
app.use("/api/docs", swaggerUi.serve, swaggerUi.setup(swaggerDoc));
app.get("/docs-json", (req, res) => {
  res.json(swaggerDoc);
});

app.get("/", (req, res, next) => {
  res.send({ message: "Hello API" });
  next();
});
app.use(errorMiddleware);
const server = app.listen(PORT, () => {
  console.log(`Auth server is running on port http://localhost:${PORT}`);
});

server.on("error", (err) => {
  console.log("Server Error ", err);
});
