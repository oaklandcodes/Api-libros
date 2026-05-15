import cors from "cors";
import express from "express";
import morgan from "morgan";
import authRoutes from "./modules/auth/routes/auth.routes";
import bookRoutes from "./modules/books/routes/book.routes";
import memoryBookRoutes from "./modules/books/routes/book.memory.routes";
import externalBooksRoutes from "./modules/external/routes/external-books.routes";
import shelfRoutes from "./modules/shelf/routes/shelf.routes";
import reviewRoutes from "./modules/reviews/routes/review.routes";
import userReviewRoutes from "./modules/reviews/routes/user-reviews.routes";
import friendsRoutes from "./modules/friends/routes/friends.routes";
import { errorMiddleware } from "./middlewares/error.middleware";
import swaggerUi from "swagger-ui-express";
import { swaggerSpec } from "./docs/swagger";

const app = express();

//middlewares basicos
app.use(cors());
app.use(express.json());
app.use(morgan("dev"));

// Health check
app.get("/ping", (_req, res) => {
  return res.status(200).send("pong");
});

app.use("/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.use("/auth", authRoutes);
app.use("/books", bookRoutes);
app.use("/books", reviewRoutes);
app.use("/reviews", userReviewRoutes);
app.use("/books-memory", memoryBookRoutes);
app.use("/external", externalBooksRoutes);
app.use("/shelf", shelfRoutes);
app.use("/friends", friendsRoutes);

app.use(errorMiddleware);

export default app;
