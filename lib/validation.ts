export const STRONG_PASSWORD = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d\s]).{8,}$/;
export const PASSWORD_HINT =
  "At least 8 characters with an uppercase letter, a lowercase letter, a number and a symbol";

/** Matches the server's E.164 rule once spaces/dashes are stripped. */
export const E164_PHONE = /^\+[1-9]\d{1,14}$/;
export const PHONE_HINT = "Include the country code, e.g. +919876543210";
export const cleanPhone = (v: string) => v.replace(/[\s\-().]/g, "");
