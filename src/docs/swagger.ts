import swaggerJSDoc from "swagger-jsdoc";

const options: swaggerJSDoc.Options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "API Libros",
      version: "1.0.0",
      description: "Documentacion de la API de libros, auth y shelf"
    },
    servers: [
      {
        url: "http://localhost:3001"
      }
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT"
        }
      }
    }
  },
  apis: ["./src/modules/**/*.ts"]
};

export const swaggerSpec = swaggerJSDoc(options);