import { Router } from "express";
import swaggerUi from "swagger-ui-express";
import { generateOpenApiDocument } from "./openapi.js";

export const docsRouter = Router();

docsRouter.get("/openapi.json", (req, res) => {
    const document = generateOpenApiDocument();
    res.json(document);
});


docsRouter.use("/", swaggerUi.serve, swaggerUi.setup(undefined , {
    swaggerOptions: {
        url: "/docs/openapi.json",
    },
}),
);
