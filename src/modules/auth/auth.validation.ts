type ValidationData = Record<string, unknown>;

const isObject = (data: unknown): data is ValidationData =>
  typeof data === "object" && data !== null && !Array.isArray(data);

// Register validation
export const validateRegister = (data: unknown): boolean => {
  if (!isObject(data)) return false;

  const { name, email, password, role } = data;

  return (
    typeof name === "string" &&
    name.trim().length >= 2 &&
    typeof email === "string" &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) &&
    typeof password === "string" &&
    password.length >= 8 &&
    (role === "buyer" || role === "seller")
  );
};

// Login validation
export const validateLogin = (data: unknown): boolean => {
  if (!isObject(data)) return false;

  const { email, password } = data;

  return (
    typeof email === "string" &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) &&
    typeof password === "string" &&
    password.length > 0
  );
};

// Google login validation
export const validateGoogleLogin = (data: unknown): boolean => {
  if (!isObject(data)) return false;

  return (
    typeof data.idToken === "string" &&
    data.idToken.length > 0 &&
    (data.role === undefined ||
      data.role === "buyer" ||
      data.role === "seller")
  );
};