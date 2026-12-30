import {
        extendZodWithOpenApi ,
        OpenAPIRegistry,
        OpenApiGeneratorV3,
} from "@asteasolutions/zod-to-openapi";



import {z} from "zod";



extendZodWithOpenApi(z);


export const registry = new OpenAPIRegistry();

export function generateOpenApiDocument() {
        const generator = new OpenApiGeneratorV3(registry.definitions);

        return generator.generateDocument({
                openapi: "3.0.0",
                info: {
                        title: "Liwach API",
                        version: "1.0.0",
                        description: "API for the Liwach project",
                },
                servers: [
                        {
                                url: "/api/v1",
                                description: "Liwach API v1",
                        },
                ],
        });
}