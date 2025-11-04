export type EmailValidation = {
  email: string;
  status: "valid" | "invalid" | "duplicate";
};

export type MemberActionResult = {
  email: string;
  status: "added" | "restored" | "duplicate";
};
