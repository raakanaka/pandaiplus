import { useMemo } from "react";

export function useEmailValidation() {
  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validateBulkEmails = (
    value: string,
    existingEmails: string[]
  ): Array<{ email: string; status: "valid" | "invalid" | "duplicate" }> => {
    const emails = value
      .split(/[\n,;]/)
      .map((email) => email.trim())
      .filter((email) => email.length > 0);

    const validated: Array<{
      email: string;
      status: "valid" | "invalid" | "duplicate";
    }> = [];
    const seen = new Set<string>();

    for (const email of emails) {
      if (!validateEmail(email)) {
        validated.push({ email, status: "invalid" });
      } else if (existingEmails.includes(email)) {
        validated.push({ email, status: "duplicate" });
      } else if (seen.has(email)) {
        validated.push({ email, status: "duplicate" });
      } else {
        validated.push({ email, status: "valid" });
        seen.add(email);
      }
    }

    return validated;
  };

  return useMemo(
    () => ({
      validateEmail,
      validateBulkEmails,
    }),
    []
  );
}
