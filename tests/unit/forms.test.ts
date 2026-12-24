import { describe, expect, it } from "vitest";
import { signUpInput } from "@/lib/forms";

describe("sign-up input", () => {
  const good = { email: "a@example.com", password: "long-enough-pass", displayName: "  Ada  " };
  it("trims the name", () => expect(signUpInput.parse(good).displayName).toBe("Ada"));
  it("drops fields a client must not choose", () => {
    expect(signUpInput.parse({ ...good, role: "OWNER", account_status: "ACTIVE" })).not.toHaveProperty("role");
  });
  it("rejects short passwords and blank names", () => {
    expect(signUpInput.safeParse({ ...good, password: "short" }).success).toBe(false);
    expect(signUpInput.safeParse({ ...good, displayName: "   " }).success).toBe(false);
  });
});
