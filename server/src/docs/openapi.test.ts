import { describe, it, expect } from "vitest";
import { generateOpenApiDocument } from "./openapi.js";

describe("OpenAPI Documentation", () => {
    it("generates a valid OpenAPI document", () => {
        const document = generateOpenApiDocument();
        // expect(document).toBeDefined();
        expect(document.openapi).toBe("3.0.0");
        expect(document.info.title).toBe("Liwach API");
        expect(document.info.version).toBe("1.0.0");
        expect(document.info.description).toBe("API for the Liwach project");


        const json = JSON.stringify(document);
        expect(() => JSON.parse(json)).not.toThrow();
    });
    it("contains the expected API server configuration", () => {
        const document = generateOpenApiDocument();
        expect(document.servers).toEqual([
            {
                url: "/api/v1",
                description: "Liwach API v1",
            },
        ]);
    });
});