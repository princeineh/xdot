// ─────────────────────────────────────────────────────────────────────────────
// DotX — Coins & Tokens Module
// Handles: earning, spending, referral rewards, token top-ups
// ─────────────────────────────────────────────────────────────────────────────

import readlineSync from 'readline-sync';
import { UserProfile, CoinLedgerEntry } from '../data/types';
import { saveUser, getUserById } from '../data/store';
import { agentSay, success, warn, info, blank, header, divider, muted } from '../utils/formatter';
import { COPY } from './prompts';

const COIN_REWARDS = {
  welcomeBonus: 10,
  profileComplete: 20,
  profileLive: 30,
  projectAdded: 5,
  recommendationReceived: 10,
  inviteeSigned: 15,
  inviteeActive7Days: 25,
  inviteeInvitesOthers: 10,
  dailyLogin: 2,
};

const TOKEN_REWARDS = {
  projectAdded: 5,
  recommendationReceived: 3,
  introAccepted: 2,
  dailyLogin: 3,
  inviteeActive: 10,
};

// ─── Award coins ──────────────────────────────────────────────────────────────

export function awardCoins(user: UserProfile, amount: number, reason: string): UserProfile {
  const entry: CoinLedgerEntry = {
    id: `coin_${Date.now()}_${Math.random().toString(36).slice(2)}`,
    amount,
    reason,
    createdAt: new Date().toISOString(),
  };
  user.coins += amount;
  user.coinLedger.push(entry);
  saveUser(user);
  return user;
}

// ─── Award tokens ─────────────────────────────────────────────────────────────

export function awardTokens(user: UserProfile, amount: number, reason: string): UserProfile {
  user.dailyTokenState.remaining = Math.min(
    user.dailyTokenState.remaining + amount,
    user.dailyTokenState.limit
  );
  saveUser(user);
  agentSay(COPY.tokenEarned(amount, reason));
  return user;
}

// ─── Referral chain rewards ───────────────────────────────────────────────────

/**
 * Call this when a new user signs up via invite code.
 * Awards coins to the referrer.
 */
export function processReferralSignup(newUser: UserProfile): void {
  if (!newUser.invitedByUserId) return;

  const referrer = getUserById(newUser.invitedByUserId);
  if (!referrer) return;

  referrer.invitedUsers.push(newUser.id);
  const updated = awardCoins(
    referrer,
    COIN_REWARDS.inviteeSigned,
    `${newUser.displayName} joined via your invite`
  );
  saveUser(updated);

  success(`Your invite link brought ${newUser.displayName} to DotX!`);
}

/**
 * Call this when an invited user completes 7 days of activity.
 * Awards further coins to the referrer.
 */
export function processReferralActive(referrerId: string, inviteeName: string): void {
  const referrer = getUserById(referrerId);
  if (!referrer) return;

  awardCoins(referrer, COIN_REWARDS.inviteeActive7Days, `${inviteeName} became active (7-day)`);
  awardTokens(referrer, TOKEN_REWARDS.inviteeActive, `${inviteeName} is now active`);
}

// ─── Platform activity rewards ────────────────────────────────────────────────

export function rewardProjectAdded(user: UserProfile): UserProfile {
  user = awardCoins(user, COIN_REWARDS.projectAdded, 'Project added');
  user = awardTokens(user, TOKEN_REWARDS.projectAdded, 'Project added');
  return user;
}

export function rewardRecommendationReceived(user: UserProfile): UserProfile {
  user = awardCoins(user, COIN_REWARDS.recommendationReceived, 'Recommendation received');
  user = awardTokens(user, TOKEN_REWARDS.recommendationReceived, 'Recommendation received');
  return user;
}

export function rewardDailyLogin(user: UserProfile): UserProfile {
  user = awardCoins(user, COIN_REWARDS.dailyLogin, 'Daily login');
  user = awardTokens(user, TOKEN_REWARDS.dailyLogin, 'Daily login');
  return user;
}

export function rewardProfileLive(user: UserProfile): UserProfile {
  user = awardCoins(user, COIN_REWARDS.profileLive, 'Profile went live');
  return user;
}

// ─── Spend coins ──────────────────────────────────────────────────────────────

export function spendCoins(
  user: UserProfile,
  amount: number,
  reason: string
): { user: UserProfile; success: boolean } {
  if (user.coins < amount) {
    return { user, success: false };
  }
  const entry: CoinLedgerEntry = {
    id: `coin_${Date.now()}`,
    amount: -amount,
    reason,
    createdAt: new Date().toISOString(),
  };
  user.coins -= amount;
  user.coinLedger.push(entry);
  saveUser(user);
  return { user, success: true };
}

// ─── Buy tokens with coins ────────────────────────────────────────────────────

const TOKEN_BUNDLE_COST = 10;   // 10 coins = 20 more tokens
const TOKEN_BUNDLE_AMOUNT = 20;

export function buyTokensWithCoins(user: UserProfile): UserProfile {
  const result = spendCoins(user, TOKEN_BUNDLE_COST, 'Bought 20 extra intro tokens');
  if (!result.success) {
    warn(`Not enough coins. You need ${TOKEN_BUNDLE_COST} coins. You have ${user.coins}.`);
    return user;
  }
  user = result.user;
  user = awardTokens(user, TOKEN_BUNDLE_AMOUNT, 'Token bundle purchased');
  success(`Bought ${TOKEN_BUNDLE_AMOUNT} extra introduction tokens!`);
  return user;
}

// ─── Wallet screen ────────────────────────────────────────────────────────────

export function runWallet(user: UserProfile): UserProfile {
  header('Coins & Tokens Wallet');

  blank();
  info(`  ⬡ Coins balance       ${user.coins}`);
  info(`  ◈ Tokens today        ${user.dailyTokenState.remaining} / ${user.dailyTokenState.limit}`);

  blank();
  divider();
  info('How to earn more coins:');
  muted('  • Invite friends who join                 +15 coins');
  muted('  • Invited friend stays active 7 days      +25 coins');
  muted('  • Receive a recommendation                +10 coins');
  muted('  • Add a new project                        +5 coins');
  muted('  • Log in daily                             +2 coins');

  blank();
  info('How to spend coins:');
  muted(`  • Buy 20 extra tokens                    ${TOKEN_BUNDLE_COST} coins`);
  muted('  • Boost profile in discovery             20 coins');
  muted('  • Boost a project                        15 coins');

  blank();
  divider();

  if (user.coinLedger.length > 0) {
    info('Recent activity:');
    user.coinLedger
      .slice(-5)
      .reverse()
      .forEach((entry) => {
        const sign = entry.amount >= 0 ? '+' : '';
        console.log(`  ${sign}${entry.amount}  ${entry.reason}`);
      });
  }

  blank();
  const action = readlineSync.keyInSelect(
    [`Buy 20 tokens for ${TOKEN_BUNDLE_COST} coins`, 'Back'],
    'What would you like to do?',
    { cancel: false }
  );

  if (action === 0) {
    user = buyTokensWithCoins(user);
  }

  return user;
}
