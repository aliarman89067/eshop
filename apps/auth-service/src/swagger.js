import swaggerAutogen from "swagger-autogen";

const docs = {
  info: {
    title: "Auth Servive API",
    description: "Automatically generated swagger docs",
    version: "1.0.0",
  },
  host: "localhost:6001",
  schemes: ["http"],
  basePath: "/api",
};

const outputFile = "./assets/swagger-output.json";
const endPointsFiles = ["./routes/auth.router.ts"];

swaggerAutogen()(outputFile, endPointsFiles, docs);
