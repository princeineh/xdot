"use strict";
// ─────────────────────────────────────────────────────────────────────────────
// DotX — Input Validators
// ─────────────────────────────────────────────────────────────────────────────
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateEmail = validateEmail;
exports.validatePhone = validatePhone;
exports.validateName = validateName;
exports.validateTagline = validateTagline;
exports.validateIntroMessage = validateIntroMessage;
exports.validateYears = validateYears;
exports.validateSkillList = validateSkillList;
exports.validateInterestList = validateInterestList;
exports.sanitize = sanitize;
function validateEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}
function validatePhone(phone) {
    // accepts +2348012345678 or 08012345678 style numbers
    return /^\+?[0-9]{7,15}$/.test(phone.replace(/[\s\-]/g, ''));
}
function validateName(name) {
    return name.trim().length >= 2 && name.trim().length <= 60;
}
function validateTagline(tagline) {
    return tagline.trim().length >= 5 && tagline.trim().length <= 120;
}
function validateIntroMessage(message) {
    const trimmed = message.trim();
    if (trimmed.length < 10)
        return false;
    if (trimmed.length > 160)
        return false;
    // no links in first hi
    if (/https?:\/\//i.test(trimmed))
        return false;
    if (/www\./i.test(trimmed))
        return false;
    return true;
}
function validateYears(input) {
    const n = parseInt(input, 10);
    return !isNaN(n) && n >= 0 && n <= 60;
}
function validateSkillList(skills) {
    return skills
        .split(',')
        .map((s) => s.trim())
        .filter((s) => s.length >= 2 && s.length <= 60)
        .slice(0, 10);
}
function validateInterestList(interests) {
    return interests
        .split(',')
        .map((s) => s.trim())
        .filter((s) => s.length >= 2 && s.length <= 60)
        .slice(0, 10);
}
function sanitize(input) {
    return input.trim().replace(/[<>]/g, '');
}
//# sourceMappingURL=validator.js.map