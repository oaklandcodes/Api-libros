import { ErrorRequestHandler } from "express";
import { ZodError } from "zod";

import { NotFoundError } from "../errors/not-found.error";

export const errorMiddleware: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error instanceof ZodError) {
    return res.status(400).json({
      message: "Datos invalidos",
      issues: error.issues
    });
  }

  if (error instanceof NotFoundError) {
    return res.status(404).json({
      message: error.message
    });
  }

  return res.status(500).json({
    message: "Error interno del servidor"
  });
};