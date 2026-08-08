import { parseWithZod } from "@conform-to/zod/v4";
import { describe, expect, it } from "vitest";
import { z } from "zod";

/**
 * Doubles as the worked example for server-side form validation: define a zod
 * schema, hand the submitted FormData to conform, and branch on the status.
 * Note the `@conform-to/zod/v4` entry point — the package default still
 * targets zod 3.
 */
const signUpSchema = z.object({
  acceptsTerms: z.literal("on", {
    error: "You must accept the terms",
  }),
  email: z.email("Enter a valid email address"),
  name: z.string().min(1, "Name is required"),
});

function submit(fields: Record<string, string>) {
  const formData = new FormData();

  for (const [key, value] of Object.entries(fields)) {
    formData.append(key, value);
  }

  return parseWithZod(formData, { schema: signUpSchema });
}

describe("sign-up form validation", () => {
  it("accepts a complete submission", () => {
    const submission = submit({
      acceptsTerms: "on",
      email: "ada@example.com",
      name: "Ada",
    });

    expect(submission.status).toBe("success");
  });

  it("reports a field-level error for a malformed email", () => {
    const submission = submit({
      acceptsTerms: "on",
      email: "not-an-email",
      name: "Ada",
    });

    expect(submission.status).toBe("error");
    expect(submission.reply().error?.email).toEqual([
      "Enter a valid email address",
    ]);
  });

  it("reports every invalid field at once", () => {
    const submission = submit({ email: "", name: "" });

    expect(submission.status).toBe("error");

    const { error } = submission.reply();

    expect(Object.keys(error ?? {})).toEqual(
      expect.arrayContaining(["email", "name", "acceptsTerms"])
    );
  });
});
