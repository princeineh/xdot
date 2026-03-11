"use strict";
// ─────────────────────────────────────────────────────────────────────────────
// DotX — Onboarding Module
// Guides a new user through profile creation step by step.
// ─────────────────────────────────────────────────────────────────────────────
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.runOnboarding = runOnboarding;
exports.loginUser = loginUser;
const readline_sync_1 = __importDefault(require("readline-sync"));
const uuid_1 = require("uuid");
const store_1 = require("../data/store");
const profile_1 = require("./profile");
const formatter_1 = require("../utils/formatter");
const validator_1 = require("../utils/validator");
const prompts_1 = require("./prompts");
const coins_1 = require("./coins");
const DAILY_TOKEN_LIMIT = 50;
function todayDateString() {
    return new Date().toISOString().split('T')[0];
}
function freshTokenState() {
    return { date: todayDateString(), remaining: DAILY_TOKEN_LIMIT, limit: DAILY_TOKEN_LIMIT };
}
/**
 * Full interactive onboarding flow for a brand-new user.
 * Returns the created and saved UserProfile.
 */
function runOnboarding(inviteCode) {
    (0, formatter_1.header)('Welcome to DotX / iFarm Africa');
    (0, formatter_1.agentSay)('Africa, introduce yourself.\n');
    (0, formatter_1.agentSay)('Let\'s create your profile. This takes about 2 minutes.');
    (0, formatter_1.blank)();
    // ── Email ──────────────────────────────────────────────────────────────────
    let email = '';
    while (!(0, validator_1.validateEmail)(email)) {
        email = readline_sync_1.default.question((0, formatter_1.prompt)('Your email address'));
        if (!(0, validator_1.validateEmail)(email))
            (0, formatter_1.warn)('Please enter a valid email address.');
    }
    const existing = (0, store_1.getUserByEmail)(email);
    if (existing) {
        (0, formatter_1.agentSay)(`Welcome back, ${existing.firstName}. Logging you in.`);
        return existing;
    }
    // ── Name ───────────────────────────────────────────────────────────────────
    let firstName = '';
    while (!(0, validator_1.validateName)(firstName)) {
        firstName = (0, validator_1.sanitize)(readline_sync_1.default.question((0, formatter_1.prompt)('First name')));
        if (!(0, validator_1.validateName)(firstName))
            (0, formatter_1.warn)('Name must be 2–60 characters.');
    }
    let lastName = '';
    while (!(0, validator_1.validateName)(lastName)) {
        lastName = (0, validator_1.sanitize)(readline_sync_1.default.question((0, formatter_1.prompt)('Last name')));
        if (!(0, validator_1.validateName)(lastName))
            (0, formatter_1.warn)('Name must be 2–60 characters.');
    }
    // ── Country ────────────────────────────────────────────────────────────────
    (0, formatter_1.agentSay)('Where are you based?');
    const countryIdx = readline_sync_1.default.keyInSelect([...prompts_1.AFRICAN_COUNTRIES], (0, formatter_1.prompt)('Choose your country'), { cancel: false });
    const country = prompts_1.AFRICAN_COUNTRIES[countryIdx];
    const city = (0, validator_1.sanitize)(readline_sync_1.default.question((0, formatter_1.prompt)('City or town')));
    // ── Skill category ─────────────────────────────────────────────────────────
    (0, formatter_1.agentSay)('What best describes your work?');
    const categoryIdx = readline_sync_1.default.keyInSelect([...prompts_1.SKILL_CATEGORIES], (0, formatter_1.prompt)('Choose your primary skill category'), { cancel: false });
    const primaryCategory = prompts_1.SKILL_CATEGORIES[categoryIdx];
    // ── Tagline ────────────────────────────────────────────────────────────────
    (0, formatter_1.agentSay)('Write one sentence about what you do. Be specific.');
    (0, formatter_1.muted)('Examples: "I make custom leather shoes" or "I repair generators and diesel engines"');
    let tagline = '';
    while (!(0, validator_1.validateTagline)(tagline)) {
        tagline = (0, validator_1.sanitize)(readline_sync_1.default.question((0, formatter_1.prompt)('What do you do? (5–120 chars)')));
        if (!(0, validator_1.validateTagline)(tagline))
            (0, formatter_1.warn)('Please be a bit more descriptive (5–120 characters).');
    }
    // ── Skills ─────────────────────────────────────────────────────────────────
    (0, formatter_1.agentSay)('List your key skills, separated by commas.');
    (0, formatter_1.muted)('Example: leather crafting, shoe design, custom orders');
    const skillsRaw = readline_sync_1.default.question((0, formatter_1.prompt)('Your skills'));
    const skills = (0, validator_1.validateSkillList)(skillsRaw);
    // ── Years of experience ────────────────────────────────────────────────────
    let yearsStr = '';
    while (!(0, validator_1.validateYears)(yearsStr)) {
        yearsStr = readline_sync_1.default.question((0, formatter_1.prompt)('Years of experience'));
        if (!(0, validator_1.validateYears)(yearsStr))
            (0, formatter_1.warn)('Please enter a number between 0 and 60.');
    }
    const yearsOfExperience = parseInt(yearsStr, 10);
    // ── Interests ──────────────────────────────────────────────────────────────
    (0, formatter_1.agentSay)('What are your interests? (sports, hobbies, passions)');
    (0, formatter_1.muted)('Example: football, fashion, music, small business');
    const interestsRaw = readline_sync_1.default.question((0, formatter_1.prompt)('Your interests'));
    const interests = (0, validator_1.validateInterestList)(interestsRaw);
    // ── Contact preference ─────────────────────────────────────────────────────
    (0, formatter_1.agentSay)('How should people contact you?');
    const contactOptions = ['Platform only', 'Email', 'Phone'];
    const contactIdx = readline_sync_1.default.keyInSelect(contactOptions, (0, formatter_1.prompt)('Contact preference'), {
        cancel: false,
    });
    const contactMap = ['platform_only', 'email', 'phone'];
    const contactPreference = contactMap[contactIdx];
    let phone;
    if (contactPreference === 'phone') {
        phone = readline_sync_1.default.question((0, formatter_1.prompt)('Phone number (e.g. +2348012345678)'));
    }
    // ── Build the user object ──────────────────────────────────────────────────
    const now = new Date().toISOString();
    let user = {
        id: (0, uuid_1.v4)(),
        firstName,
        lastName,
        displayName: `${firstName} ${lastName}`,
        tagline,
        email,
        phone,
        country,
        city: city || 'Unknown',
        primaryCategory,
        skills,
        yearsOfExperience,
        certifications: [],
        awards: [],
        recommendations: [],
        projects: [],
        interests,
        availabilityStatus: 'available',
        contactPreference,
        profilePhotoUrl: undefined,
        badges: [],
        coins: 0,
        coinLedger: [],
        dailyTokenState: freshTokenState(),
        introductionsSent: [],
        introductionsReceived: [],
        invitedByUserId: inviteCode,
        invitedUsers: [],
        isLive: false,
        joinedAt: now,
        lastActiveAt: now,
        profileCompletionScore: 0,
    };
    // score and save
    user = (0, profile_1.syncProfileStatus)(user);
    // welcome coins
    user = (0, coins_1.awardCoins)(user, 10, 'Welcome to DotX');
    // if invited by someone, that referrer will be handled in index.ts
    (0, store_1.saveUser)(user);
    (0, formatter_1.blank)();
    (0, formatter_1.divider)();
    if (user.isLive) {
        (0, formatter_1.success)(`${user.displayName}, your profile is LIVE!`);
        (0, formatter_1.agentSay)(prompts_1.COPY.profileLive);
    }
    else {
        (0, formatter_1.agentSay)(prompts_1.COPY.profileIncomplete);
        (0, formatter_1.info)(`Profile score: ${user.profileCompletionScore}%. Add a project or photo to go live.`);
    }
    (0, formatter_1.divider)();
    return user;
}
/**
 * Resume session for a returning user (by email).
 */
function loginUser() {
    (0, formatter_1.header)('DotX — Welcome Back');
    const email = readline_sync_1.default.question((0, formatter_1.prompt)('Your email address'));
    const user = (0, store_1.getUserByEmail)(email);
    if (!user) {
        (0, formatter_1.warn)('No account found with that email.');
        const create = readline_sync_1.default.keyInYNStrict('Would you like to create a new account?');
        if (create)
            return runOnboarding();
        return null;
    }
    (0, formatter_1.success)(`Welcome back, ${user.firstName}.`);
    return user;
}
//# sourceMappingURL=onboarding.js.map