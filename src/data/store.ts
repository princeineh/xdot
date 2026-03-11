// ─────────────────────────────────────────────────────────────────────────────
// DotX / iFarm Africa — In-memory Data Store
// In production this would be backed by a database (e.g. PostgreSQL + Redis)
// ─────────────────────────────────────────────────────────────────────────────

import * as fs from 'fs';
import * as path from 'path';
import { UserProfile, Introduction } from './types';

const DATA_DIR = path.join(__dirname, '../../data');
const USERS_FILE = path.join(DATA_DIR, 'users.json');
const INTROS_FILE = path.join(DATA_DIR, 'introductions.json');

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function readJSON<T>(filePath: string, fallback: T): T {
  try {
    if (fs.existsSync(filePath)) {
      return JSON.parse(fs.readFileSync(filePath, 'utf-8')) as T;
    }
  } catch {
    // corrupt file — return fallback
  }
  return fallback;
}

function writeJSON<T>(filePath: string, data: T): void {
  ensureDataDir();
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
}

// ─── Users ───────────────────────────────────────────────────────────────────

export function getAllUsers(): UserProfile[] {
  return readJSON<UserProfile[]>(USERS_FILE, []);
}

export function getUserById(id: string): UserProfile | null {
  return getAllUsers().find((u) => u.id === id) ?? null;
}

export function getUserByEmail(email: string): UserProfile | null {
  return getAllUsers().find((u) => u.email.toLowerCase() === email.toLowerCase()) ?? null;
}

export function saveUser(user: UserProfile): void {
  const users = getAllUsers();
  const idx = users.findIndex((u) => u.id === user.id);
  if (idx >= 0) {
    users[idx] = user;
  } else {
    users.push(user);
  }
  writeJSON(USERS_FILE, users);
}

export function deleteUser(id: string): void {
  const users = getAllUsers().filter((u) => u.id !== id);
  writeJSON(USERS_FILE, users);
}

// ─── Introductions ───────────────────────────────────────────────────────────

export function getAllIntroductions(): Introduction[] {
  return readJSON<Introduction[]>(INTROS_FILE, []);
}

export function saveIntroduction(intro: Introduction): void {
  const intros = getAllIntroductions();
  const idx = intros.findIndex((i) => i.id === intro.id);
  if (idx >= 0) {
    intros[idx] = intro;
  } else {
    intros.push(intro);
  }
  writeJSON(INTROS_FILE, intros);
}

export function getIntroductionById(id: string): Introduction | null {
  return getAllIntroductions().find((i) => i.id === id) ?? null;
}

// ─── Live users (profile complete enough to appear in discovery) ─────────────

export function getLiveUsers(): UserProfile[] {
  return getAllUsers().filter((u) => u.isLive && u.profileCompletionScore >= 60);
}
