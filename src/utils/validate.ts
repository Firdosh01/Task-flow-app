const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const emailError = (email: string) =>
  EMAIL.test(email.trim()) ? undefined : "Enter a valid email address";
export const nameError = (name: string) =>
  name.trim().length < 2 ? "Enter your name" : undefined;
export const newPasswordError = (password: string) =>
  password.length < 8
    ? "Use at least 8 characters"
    : password.length > 72
      ? "Password is too long"
      : undefined;
