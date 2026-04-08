import { ErrorRequestHandler } from "express";
import { ZodError } from "zod";

import { ConflictError } from "../errors/conflict.error";
import { NotFoundError } from "../errors/not-found.error";
import { UnauthorizedError } from "../errors/unauthorized.error";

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

  if (error instanceof ConflictError) {
    return res.status(409).json({
      message: error.message
    });
  }

  if (error instanceof UnauthorizedError) {
    return res.status(401).json({
      message: error.message
    });
  }

  return res.status(500).json({
    message: "Error interno del servidor"
  });
};