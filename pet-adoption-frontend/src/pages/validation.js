// Shared form validators. Each returns an error message, or "" when the value is valid.

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const NAME_RE = /^[A-Za-z][A-Za-z .'-]*$/;
const PHONE_RE = /^\+?[0-9][0-9\s-]{6,14}[0-9]$/;

export const validateEmail = (v) => {
  const value = v.trim();
  if (!value) return "Email is required.";
  if (value.length > 254 || !EMAIL_RE.test(value)) return "Enter a valid email address, like name@example.com.";
  return "";
};

export const validateName = (v) => {
  const value = v.trim();
  if (!value) return "Full name is required.";
  if (value.length < 2) return "Name must be at least 2 characters.";
  if (value.length > 60) return "Name must be 60 characters or fewer.";
  if (!NAME_RE.test(value)) return "Name can only contain letters, spaces, apostrophes, dots and hyphens.";
  return "";
};

export const validatePhone = (v) => {
  const value = v.trim();
  if (!value) return "Phone number is required.";
  if (!PHONE_RE.test(value) || value.replace(/\D/g, "").length < 10 || value.replace(/\D/g, "").length > 13) {
    return "Enter a valid phone number with 10 to 13 digits.";
  }
  return "";
};

export const validateAddress = (v) => {
  const value = v.trim();
  if (!value) return "";
  if (value.length < 5) return "Address looks too short.";
  if (value.length > 200) return "Address must be 200 characters or fewer.";
  return "";
};

export const validateNewPassword = (v) => {
  if (!v) return "Password is required.";
  if (v.length < 8) return "Password must be at least 8 characters.";
  if (v.length > 64) return "Password must be 64 characters or fewer.";
  if (/\s/.test(v)) return "Password cannot contain spaces.";
  if (!/[a-z]/.test(v)) return "Add at least one lowercase letter.";
  if (!/[A-Z]/.test(v)) return "Add at least one uppercase letter.";
  if (!/[0-9]/.test(v)) return "Add at least one number.";
  if (!/[^A-Za-z0-9]/.test(v)) return "Add at least one special character, like ! or @.";
  return "";
};

export const validateLoginPassword = (v) => (v ? "" : "Password is required.");
