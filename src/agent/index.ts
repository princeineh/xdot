#!/usr/bin/env node
// ─────────────────────────────────────────────────────────────────────────────
// DotX / iFarm Africa — Platform Agent
// Africa, introduce yourself.
// ─────────────────────────────────────────────────────────────────────────────

import readlineSync from 'readline-sync';
import { UserProfile } from '../data/types';
import { getUserByEmail, saveUser } from '../data/store';
import { runOnboarding, loginUser } from './onboarding';
import { runSayHi, runInbox, refreshTokensIfNewDay, showTokenStatus } from './sayhi';
import { runDiscovery } from './discovery';
import { runWallet, rewardDailyLogin, rewardProfileLive } from './coins';
import { runAddProject, runUpdateProject, runInvite, logDailyActivity } from './tracker';
import { showProfileCard, showStatSheet, checkLiveStatus, syncProfileStatus } from './profile';
import {
  header, agentSay, info, muted, blank, divider, success, warn,
} from '../utils/formatter';
import { dailyGreeting, HOME_OPTIONS } from './prompts';

// ─── Boot splash ──────────────────────────────────────────────────────────────

function renderSplash(): void {
  console.clear();
  blank();
  blank();
  console.log('  \x1b[1;36mDotX\x1b[0m  \x1b[2m/ iFarm Africa\x1b[0m');
  blank();
  console.log('  \x1b[1;37mAre you ready to create?\x1b[0m');
  blank();
}

// ─── Auth gate ────────────────────────────────────────────────────────────────

function runAuthMenu(): UserProfile | null {
  renderSplash();

  const start = readlineSync.keyInYNStrict('  Start');
  if (!start) {
    blank();
    console.log('  \x1b[2mGoodbye.\x1b[0m');
    blank();
    return null;
  }

  blank();
  const choice = readlineSync.keyInSelect(
    ['Sign up', 'Log in'],
    '  ',
    { cancel: false }
  );

  blank();
  if (choice === 0) return runOnboarding();
  if (choice === 1) return loginUser();
  return null;
}

// ─── Home screen ──────────────────────────────────────────────────────────────

function renderHomeScreen(user: UserProfile): void {
  console.clear();
  divider();
  agentSay(dailyGreeting(user.firstName));
  divider();
  blank();
  info(`  ⬡ Coins: ${user.coins}    ◈ Tokens today: ${user.dailyTokenState.remaining}/${user.dailyTokenState.limit}`);
  if (!user.isLive) {
    warn(`  Profile score: ${user.profileCompletionScore}% — not live yet`);
  } else {
    muted(`  Profile score: ${user.profileCompletionScore}%  ✓ Live`);
  }
  blank();
  info('  What would you like to do?');
  blank();
  HOME_OPTIONS.forEach((opt) => {
    console.log(`  [${opt.key}] ${opt.label}`);
  });
  blank();
}

// ─── Main loop ────────────────────────────────────────────────────────────────

async function main(): Promise<void> {
  let user = runAuthMenu();
  if (!user) {
    console.log('\nGoodbye. Africa waits for your introduction.\n');
    process.exit(0);
  }

  // Daily login reward
  const today = new Date().toISOString().split('T')[0];
  const wasActiveToday = user.lastActiveAt.startsWith(today);
  if (!wasActiveToday) {
    user = rewardDailyLogin(user);
    agentSay(`Daily login bonus applied. +2 coins, +3 tokens.`);
  }

  // Refresh tokens for new day
  user = refreshTokensIfNewDay(user);
  logDailyActivity(user);

  // If newly went live, reward
  if (user.isLive && user.profileCompletionScore >= 60) {
    const alreadyRewarded = user.coinLedger.some((e) => e.reason === 'Profile went live');
    if (!alreadyRewarded) {
      user = rewardProfileLive(user);
      success('Your profile is live! You earned 30 coins.');
    }
  }

  let running = true;

  while (running) {
    renderHomeScreen(user);

    const input = readlineSync.question('  › ').trim();

    switch (input) {
      case '1': {
        user = runAddProject(user);
        readlineSync.question('\nPress Enter to continue...');
        break;
      }

      case '2': {
        user = runUpdateProject(user);
        readlineSync.question('\nPress Enter to continue...');
        break;
      }

      case '3': {
        if (!user.isLive) {
          blank();
          warn('Complete your profile to go live before sending introductions.');
          checkLiveStatus(user);
          readlineSync.question('\nPress Enter to continue...');
        } else {
          user = runSayHi(user);
          readlineSync.question('\nPress Enter to continue...');
        }
        break;
      }

      case '4': {
        runDiscovery(user);
        readlineSync.question('\nPress Enter to continue...');
        break;
      }

      case '5': {
        const viewChoice = readlineSync.keyInSelect(
          ['View profile card', 'View stat sheet', 'Check live status', 'Back'],
          'Profile view:',
          { cancel: false }
        );
        if (viewChoice === 0) showProfileCard(user);
        if (viewChoice === 1) showStatSheet(user);
        if (viewChoice === 2) checkLiveStatus(user);
        readlineSync.question('\nPress Enter to continue...');
        break;
      }

      case '6': {
        user = runInbox(user);
        readlineSync.question('\nPress Enter to continue...');
        break;
      }

      case '7': {
        user = runWallet(user);
        readlineSync.question('\nPress Enter to continue...');
        break;
      }

      case '8': {
        runInvite(user);
        readlineSync.question('\nPress Enter to continue...');
        break;
      }

      case '0': {
        running = false;
        break;
      }

      default: {
        agentSay('Enter a number from the menu above.');
        break;
      }
    }
  }

  blank();
  divider();
  agentSay(`Until next time, ${user.firstName}. Keep creating.`);
  muted('Africa, introduce yourself.');
  divider();
  blank();
}

main().catch((err) => {
  console.error('DotX Agent crashed:', err);
  process.exit(1);
});
