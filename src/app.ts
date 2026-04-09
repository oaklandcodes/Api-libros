import cors from "cors";
import express from "express";
import morgan from "morgan";
import authRoutes from "./modules/auth/routes/auth.routes";
import bookRoutes from "./modules/books/routes/book.routes";
import memoryBookRoutes from "./modules/books/routes/book.memory.routes";
import shelfRoutes from "./modules/shelf/routes/shelf.routes";
import { errorMiddleware } from "./middlewares/error.middleware";

const app = express();

//middlewares basicos
app.use(cors());
app.use(express.json());
app.use(morgan("dev"));

// Health check
app.get("/ping", (_req, res) => {
  return res.status(200).send("pong");
});

app.use("/auth", authRoutes);
app.use("/books", bookRoutes);
app.use("/books-memory", memoryBookRoutes);
app.use("/shelf", shelfRoutes);

app.use(errorMiddleware);


export default app;
