export type PasswordStrength = {
  score: 0 | 1 | 2 | 3 | 4;
  label: "Very weak" | "Weak" | "Okay" | "Strong" | "Very strong";
};

export function getPasswordStrength(password: string): PasswordStrength {
  const pwd = password ?? "";
  let score = 0;

  if (pwd.length >= 8) score += 1;
  if (/[a-z]/.test(pwd) && /[A-Z]/.test(pwd)) score += 1;
  if (/\d/.test(pwd)) score += 1;
  if (/[^A-Za-z0-9]/.test(pwd)) score += 1;

  const labels: PasswordStrength["label"][] = ["Very weak", "Weak", "Okay", "Strong", "Very strong"];
  return { score: score as PasswordStrength["score"], label: labels[score] };
}

