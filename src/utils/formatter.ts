// ─────────────────────────────────────────────────────────────────────────────
// DotX — Terminal Formatter
// ─────────────────────────────────────────────────────────────────────────────

import chalk from 'chalk';
import { UserProfile } from '../data/types';

const DIVIDER = chalk.gray('─'.repeat(52));

export function header(text: string): void {
  console.log('');
  console.log(chalk.bold.cyan(text));
  console.log(DIVIDER);
}

export function subheader(text: string): void {
  console.log('');
  console.log(chalk.bold.white(text));
}

export function info(text: string): void {
  console.log(chalk.white(text));
}

export function muted(text: string): void {
  console.log(chalk.gray(text));
}

export function success(text: string): void {
  console.log(chalk.green('✓ ' + text));
}

export function warn(text: string): void {
  console.log(chalk.yellow('⚠ ' + text));
}

export function error(text: string): void {
  console.log(chalk.red('✗ ' + text));
}

export function agentSay(text: string): void {
  console.log('');
  console.log(chalk.bold.cyan('DotX  ') + chalk.white(text));
}

export function prompt(label: string): string {
  return chalk.cyan('› ') + chalk.white(label + ': ');
}

export function tag(text: string): string {
  return chalk.bgCyan.black(` ${text} `);
}

export function badge(text: string): string {
  return chalk.bgGreen.black(` ${text} `);
}

export function tokenBar(remaining: number, total: number): void {
  const filled = Math.round((remaining / total) * 20);
  const bar = '█'.repeat(filled) + '░'.repeat(20 - filled);
  console.log(chalk.cyan(`  Tokens  [${bar}] ${remaining}/${total}`));
}

export function divider(): void {
  console.log(DIVIDER);
}

export function blank(): void {
  console.log('');
}

export function renderProfileCard(user: UserProfile): void {
  blank();
  console.log(DIVIDER);
  console.log(chalk.bold.white(`  ${user.displayName.toUpperCase()}`));
  console.log(chalk.cyan(`  ${user.tagline}`));
  console.log(chalk.gray(`  ${user.city}, ${user.country}`));
  console.log(DIVIDER);
  console.log(chalk.white(`  Category   `) + chalk.cyan(user.primaryCategory));
  console.log(chalk.white(`  Experience `) + chalk.cyan(`${user.yearsOfExperience} years`));
  console.log(chalk.white(`  Projects   `) + chalk.cyan(user.projects.length.toString()));
  console.log(chalk.white(`  Referrals  `) + chalk.cyan(user.invitedUsers.length.toString()));
  console.log(chalk.white(`  Coins      `) + chalk.yellow(`⬡ ${user.coins}`));

  if (user.skills.length > 0) {
    blank();
    console.log(chalk.bold.white('  Skills'));
    user.skills.forEach((s) => console.log(chalk.gray('  • ') + chalk.white(s)));
  }

  if (user.interests.length > 0) {
    blank();
    console.log(chalk.bold.white('  Interests'));
    user.interests.forEach((i) => console.log(chalk.gray('  • ') + chalk.white(i)));
  }

  if (user.recommendations.length > 0) {
    blank();
    console.log(chalk.bold.white(`  Recommendations (${user.recommendations.length})`));
    user.recommendations.slice(0, 2).forEach((r) => {
      console.log(chalk.gray(`  "${r.body.slice(0, 80)}${r.body.length > 80 ? '…' : ''}"`));
      console.log(chalk.cyan(`   — ${r.fromName}, ${r.fromRole}`));
    });
  }

  if (user.badges.length > 0) {
    blank();
    console.log(chalk.bold.white('  Badges'));
    user.badges.forEach((b) => {
      const label = b.replace(/_/g, ' ');
      process.stdout.write('  ' + badge(label) + ' ');
    });
    blank();
  }

  console.log(DIVIDER);
}

export function renderStatSheet(user: UserProfile): void {
  blank();
  console.log(DIVIDER);
  console.log(chalk.bold.yellow('  CREATOR STAT SHEET'));
  console.log(DIVIDER);
  console.log(chalk.white(`  Name         `) + chalk.bold.white(user.displayName));
  console.log(chalk.white(`  Role         `) + chalk.cyan(user.tagline));
  console.log(chalk.white(`  Location     `) + chalk.white(`${user.city}, ${user.country}`));
  console.log(chalk.white(`  Category     `) + chalk.cyan(user.primaryCategory));
  console.log(chalk.white(`  Experience   `) + chalk.white(`${user.yearsOfExperience} years`));
  console.log(DIVIDER);
  console.log(chalk.white(`  Projects created      `) + chalk.bold.white(user.projects.filter((p) => p.status === 'completed').length.toString()));
  console.log(chalk.white(`  Ongoing projects      `) + chalk.bold.white(user.projects.filter((p) => p.status === 'ongoing').length.toString()));
  console.log(chalk.white(`  Recommendations       `) + chalk.bold.white(user.recommendations.length.toString()));
  console.log(chalk.white(`  Introductions sent    `) + chalk.bold.white(user.introductionsSent.length.toString()));
  console.log(chalk.white(`  Introductions rx'd    `) + chalk.bold.white(user.introductionsReceived.length.toString()));
  console.log(chalk.white(`  Friends invited       `) + chalk.bold.white(user.invitedUsers.length.toString()));
  console.log(chalk.white(`  Coins balance         `) + chalk.bold.yellow(`⬡ ${user.coins}`));
  console.log(DIVIDER);
  console.log(chalk.white(`  Profile score  `) + progressBar(user.profileCompletionScore, 100));
  console.log(DIVIDER);
  blank();
}

function progressBar(value: number, max: number): string {
  const pct = Math.min(Math.round((value / max) * 100), 100);
  const filled = Math.round(pct / 5);
  const bar = '█'.repeat(filled) + '░'.repeat(20 - filled);
  const color = pct >= 80 ? chalk.green : pct >= 60 ? chalk.yellow : chalk.red;
  return color(`[${bar}] ${pct}%`);
}
