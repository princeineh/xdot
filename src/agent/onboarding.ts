// ─────────────────────────────────────────────────────────────────────────────
// DotX — Onboarding Module
// Guides a new user through profile creation step by step.
// ─────────────────────────────────────────────────────────────────────────────

import readlineSync from 'readline-sync';
import { v4 as uuidv4 } from 'uuid';
import { UserProfile, SkillCategory, DailyTokenState } from '../data/types';
import { saveUser, getUserByEmail } from '../data/store';
import { syncProfileStatus } from './profile';
import {
  agentSay, header, info, muted, success, warn, blank, divider,
  prompt as promptLabel,
} from '../utils/formatter';
import {
  validateEmail, validateName, validateTagline, validateYears,
  validateSkillList, validateInterestList, sanitize,
} from '../utils/validator';
import { SKILL_CATEGORIES, AFRICAN_COUNTRIES, COPY } from './prompts';
import { awardCoins } from './coins';

const DAILY_TOKEN_LIMIT = 50;

function todayDateString(): string {
  return new Date().toISOString().split('T')[0];
}

function freshTokenState(): DailyTokenState {
  return { date: todayDateString(), remaining: DAILY_TOKEN_LIMIT, limit: DAILY_TOKEN_LIMIT };
}

/**
 * Full interactive onboarding flow for a brand-new user.
 * Returns the created and saved UserProfile.
 */
export function runOnboarding(inviteCode?: string): UserProfile {
  header('Welcome to DotX / iFarm Africa');
  agentSay('Africa, introduce yourself.\n');
  agentSay('Let\'s create your profile. This takes about 2 minutes.');
  blank();

  // ── Email ──────────────────────────────────────────────────────────────────
  let email = '';
  while (!validateEmail(email)) {
    email = readlineSync.question(promptLabel('Your email address'));
    if (!validateEmail(email)) warn('Please enter a valid email address.');
  }

  const existing = getUserByEmail(email);
  if (existing) {
    agentSay(`Welcome back, ${existing.firstName}. Logging you in.`);
    return existing;
  }

  // ── Name ───────────────────────────────────────────────────────────────────
  let firstName = '';
  while (!validateName(firstName)) {
    firstName = sanitize(readlineSync.question(promptLabel('First name')));
    if (!validateName(firstName)) warn('Name must be 2–60 characters.');
  }

  let lastName = '';
  while (!validateName(lastName)) {
    lastName = sanitize(readlineSync.question(promptLabel('Last name')));
    if (!validateName(lastName)) warn('Name must be 2–60 characters.');
  }

  // ── Country ────────────────────────────────────────────────────────────────
  agentSay('Where are you based?');
  const countryIdx = readlineSync.keyInSelect(
    [...AFRICAN_COUNTRIES],
    promptLabel('Choose your country'),
    { cancel: false }
  );
  const country = AFRICAN_COUNTRIES[countryIdx];

  const city = sanitize(readlineSync.question(promptLabel('City or town')));

  // ── Skill category ─────────────────────────────────────────────────────────
  agentSay('What best describes your work?');
  const categoryIdx = readlineSync.keyInSelect(
    [...SKILL_CATEGORIES],
    promptLabel('Choose your primary skill category'),
    { cancel: false }
  );
  const primaryCategory = SKILL_CATEGORIES[categoryIdx] as SkillCategory;

  // ── Tagline ────────────────────────────────────────────────────────────────
  agentSay('Write one sentence about what you do. Be specific.');
  muted('Examples: "I make custom leather shoes" or "I repair generators and diesel engines"');
  let tagline = '';
  while (!validateTagline(tagline)) {
    tagline = sanitize(readlineSync.question(promptLabel('What do you do? (5–120 chars)')));
    if (!validateTagline(tagline)) warn('Please be a bit more descriptive (5–120 characters).');
  }

  // ── Skills ─────────────────────────────────────────────────────────────────
  agentSay('List your key skills, separated by commas.');
  muted('Example: leather crafting, shoe design, custom orders');
  const skillsRaw = readlineSync.question(promptLabel('Your skills'));
  const skills = validateSkillList(skillsRaw);

  // ── Years of experience ────────────────────────────────────────────────────
  let yearsStr = '';
  while (!validateYears(yearsStr)) {
    yearsStr = readlineSync.question(promptLabel('Years of experience'));
    if (!validateYears(yearsStr)) warn('Please enter a number between 0 and 60.');
  }
  const yearsOfExperience = parseInt(yearsStr, 10);

  // ── Interests ──────────────────────────────────────────────────────────────
  agentSay('What are your interests? (sports, hobbies, passions)');
  muted('Example: football, fashion, music, small business');
  const interestsRaw = readlineSync.question(promptLabel('Your interests'));
  const interests = validateInterestList(interestsRaw);

  // ── Contact preference ─────────────────────────────────────────────────────
  agentSay('How should people contact you?');
  const contactOptions = ['Platform only', 'Email', 'Phone'];
  const contactIdx = readlineSync.keyInSelect(contactOptions, promptLabel('Contact preference'), {
    cancel: false,
  });
  const contactMap = ['platform_only', 'email', 'phone'] as const;
  const contactPreference = contactMap[contactIdx];

  let phone: string | undefined;
  if (contactPreference === 'phone') {
    phone = readlineSync.question(promptLabel('Phone number (e.g. +2348012345678)'));
  }

  // ── Build the user object ──────────────────────────────────────────────────
  const now = new Date().toISOString();

  let user: UserProfile = {
    id: uuidv4(),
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
  user = syncProfileStatus(user);

  // welcome coins
  user = awardCoins(user, 10, 'Welcome to DotX');

  // if invited by someone, that referrer will be handled in index.ts
  saveUser(user);

  blank();
  divider();

  if (user.isLive) {
    success(`${user.displayName}, your profile is LIVE!`);
    agentSay(COPY.profileLive);
  } else {
    agentSay(COPY.profileIncomplete);
    info(`Profile score: ${user.profileCompletionScore}%. Add a project or photo to go live.`);
  }

  divider();

  return user;
}

/**
 * Resume session for a returning user (by email).
 */
export function loginUser(): UserProfile | null {
  header('DotX — Welcome Back');
  const email = readlineSync.question(promptLabel('Your email address'));
  const user = getUserByEmail(email);

  if (!user) {
    warn('No account found with that email.');
    const create = readlineSync.keyInYNStrict('Would you like to create a new account?');
    if (create) return runOnboarding();
    return null;
  }

  success(`Welcome back, ${user.firstName}.`);
  return user;
}
