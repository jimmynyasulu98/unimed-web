export function shouldUseSecureCookies() {
  const override = process.env.SECURE_COOKIES?.trim().toLowerCase();

  if (override === "true" || override === "1") {
    return true;
  }

  if (override === "false" || override === "0") {
    return false;
  }

  return process.env.NODE_ENV === "production";
}
