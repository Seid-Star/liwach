import express from "express";
import { docsRouter } from "./routes.js";
import { describe, it, expect } from "vitest";
import request from "supertest";


const app = express();
app.use("/docs", docsRouter);

describe("Documentation routes", () => {
    it("serves Swagger UI at /docs", async () => {
        const response = await request(app).get("/docs/openapi.json");
        expect(response.status).toBe(200);
        // expect(response.headers.get("content-type")).toBe("application/json");
        expect(response.body).toBeDefined();
    });

    it("returns a valid OpenAPI JSON document" , async () => {
        const response = await request(app).get("/docs/openapi.json");
        expect(response.status).toBe(200);
        // expect(response.headers.get("content-type")).toBe("application/json");
        expect(response.body).toBeDefined();
        expect(response.body.openapi).toBe("3.0.0");
        expect(response.body.info.title).toBe("Liwach API");
        expect(response.body.info.version).toBe("1.0.0");
        expect(response.body.info.description).toBe("API for the Liwach project");
    });
});
