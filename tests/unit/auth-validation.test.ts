import { describe, it, expect } from "vitest";
import { loginSchema, registerSchema } from "@/lib/validations/auth";

describe("Auth Validation Schemas", () => {
    describe("loginSchema", () => {
        it("accepts a valid email and password", () => {
            const result = loginSchema.safeParse({
                email: "user@example.com",
                password: "secret123",
            });
            expect(result.success).toBe(true);
        });

        it("normalizes email to lowercase and trims spaces", () => {
            const result = loginSchema.safeParse({
                email: "  User@Example.COM ",
                password: "secret123",
            });
            expect(result.success).toBe(true);
            if (result.success) expect(result.data.email).toBe("user@example.com");
        });

        it("rejects an invalid email", () => {
            const result = loginSchema.safeParse({
                email: "not-an-email",
                password: "secret123",
            });
            expect(result.success).toBe(false);
        });

        it("rejects an empty password", () => {
            const result = loginSchema.safeParse({
                email: "user@example.com",
                password: "",
            });
            expect(result.success).toBe(false);
        });
    });

    describe("registerSchema", () => {
        it("accepts valid name, email and strong enough password", () => {
            const result = registerSchema.safeParse({
                name: "Muhammad Huzaifa",
                email: "user@example.com",
                password: "secret123",
            });
            expect(result.success).toBe(true);
        });

        it("rejects a short name", () => {
            const result = registerSchema.safeParse({
                name: "A",
                email: "user@example.com",
                password: "secret123",
            });
            expect(result.success).toBe(false);
        });

        it("rejects a password shorter than 8 characters", () => {
            const result = registerSchema.safeParse({
                name: "Muhammad Huzaifa",
                email: "user@example.com",
                password: "short",
            });
            expect(result.success).toBe(false);
        });

        it("rejects an invalid email", () => {
            const result = registerSchema.safeParse({
                name: "Muhammad Huzaifa",
                email: "user@",
                password: "secret123",
            });
            expect(result.success).toBe(false);
        });
    });
});