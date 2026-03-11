// ─────────────────────────────────────────────────────────────────────────────
// DotX — Profile Module
// Handles: profile completion scoring, stat sheet generation, live status
// ─────────────────────────────────────────────────────────────────────────────

import { UserProfile, Certification, Recommendation } from '../data/types';
import { saveUser } from '../data/store';
import { renderProfileCard, renderStatSheet, agentSay, success, warn } from '../utils/formatter';

const COMPLETION_WEIGHTS: { field: keyof UserProfile; points: number; label: string }[] = [
  { field: 'firstName',         points: 5,  label: 'First name' },
  { field: 'lastName',          points: 5,  label: 'Last name' },
  { field: 'profilePhotoUrl',   points: 10, label: 'Profile photo' },
  { field: 'tagline',           points: 10, label: 'What you do' },
  { field: 'city',              points: 5,  label: 'City' },
  { field: 'country',           points: 5,  label: 'Country' },
  { field: 'primaryCategory',   points: 10, label: 'Skill category' },
  { field: 'skills',            points: 10, label: 'Skills list' },
  { field: 'yearsOfExperience', points: 5,  label: 'Years of experience' },
  { field: 'interests',         points: 5,  label: 'Interests' },
  { field: 'phone',             points: 5,  label: 'Phone number' },
  { field: 'projects',          points: 15, label: 'At least one project' },
  { field: 'certifications',    points: 5,  label: 'Certifications' },
];

export function computeProfileScore(user: UserProfile): number {
  let score = 0;

  for (const item of COMPLETION_WEIGHTS) {
    const val = user[item.field];
    if (val === undefined || val === null || val === '') continue;
    if (typeof val === 'string' && val.trim() === '') continue;
    if (Array.isArray(val) && val.length === 0) continue;
    if (typeof val === 'number' && item.field === 'yearsOfExperience' && val < 0) continue;
    score += item.points;
  }

  return Math.min(score, 100);
}

export function getIncompleteFields(user: UserProfile): string[] {
  const missing: string[] = [];

  for (const item of COMPLETION_WEIGHTS) {
    const val = user[item.field];
    if (val === undefined || val === null || val === '') {
      missing.push(item.label);
      continue;
    }
    if (typeof val === 'string' && val.trim() === '') {
      missing.push(item.label);
      continue;
    }
    if (Array.isArray(val) && val.length === 0) {
      missing.push(item.label);
    }
  }

  return missing;
}

export function syncProfileStatus(user: UserProfile): UserProfile {
  user.profileCompletionScore = computeProfileScore(user);
  user.isLive = user.profileCompletionScore >= 60;
  user.lastActiveAt = new Date().toISOString();
  saveUser(user);
  return user;
}

export function showProfileCard(user: UserProfile): void {
  renderProfileCard(user);
}

export function showStatSheet(user: UserProfile): void {
  renderStatSheet(user);
}

export function addRecommendation(
  user: UserProfile,
  fromName: string,
  fromRole: string,
  body: string,
  fromUserId: string = 'manual'
): UserProfile {
  const rec: Recommendation = {
    id: `rec_${Date.now()}`,
    fromUserId,
    fromName,
    fromRole,
    body,
    createdAt: new Date().toISOString(),
  };
  user.recommendations.push(rec);
  return syncProfileStatus(user);
}

export function addCertification(
  user: UserProfile,
  title: string,
  issuedBy: string,
  year: number
): UserProfile {
  const cert: Certification = {
    id: `cert_${Date.now()}`,
    title,
    issuedBy,
    year,
    verified: false,
  };
  user.certifications.push(cert);
  return syncProfileStatus(user);
}

export function checkLiveStatus(user: UserProfile): void {
  if (user.isLive) {
    success(`Your profile is LIVE (score: ${user.profileCompletionScore}%). Africa can find you.`);
  } else {
    warn(
      `Profile score: ${user.profileCompletionScore}%. Minimum 60% required to go live.`
    );
    const missing = getIncompleteFields(user);
    if (missing.length > 0) {
      agentSay(`To go live, complete these fields:\n${missing.map((f) => `  • ${f}`).join('\n')}`);
    }
  }
}
