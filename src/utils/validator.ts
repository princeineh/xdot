// ─────────────────────────────────────────────────────────────────────────────
// DotX — Input Validators
// ─────────────────────────────────────────────────────────────────────────────

export function validateEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function validatePhone(phone: string): boolean {
  // accepts +2348012345678 or 08012345678 style numbers
  return /^\+?[0-9]{7,15}$/.test(phone.replace(/[\s\-]/g, ''));
}

export function validateName(name: string): boolean {
  return name.trim().length >= 2 && name.trim().length <= 60;
}

export function validateTagline(tagline: string): boolean {
  return tagline.trim().length >= 5 && tagline.trim().length <= 120;
}

export function validateIntroMessage(message: string): boolean {
  const trimmed = message.trim();
  if (trimmed.length < 10) return false;
  if (trimmed.length > 160) return false;
  // no links in first hi
  if (/https?:\/\//i.test(trimmed)) return false;
  if (/www\./i.test(trimmed)) return false;
  return true;
}

export function validateYears(input: string): boolean {
  const n = parseInt(input, 10);
  return !isNaN(n) && n >= 0 && n <= 60;
}

export function validateSkillList(skills: string): string[] {
  return skills
    .split(',')
    .map((s) => s.trim())
    .filter((s) => s.length >= 2 && s.length <= 60)
    .slice(0, 10);
}

export function validateInterestList(interests: string): string[] {
  return interests
    .split(',')
    .map((s) => s.trim())
    .filter((s) => s.length >= 2 && s.length <= 60)
    .slice(0, 10);
}

export function sanitize(input: string): string {
  return input.trim().replace(/[<>]/g, '');
}
