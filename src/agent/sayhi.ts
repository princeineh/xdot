// ─────────────────────────────────────────────────────────────────────────────
// DotX — Say Hi Module
// Handles: introduction system, daily token enforcement, inbox
// ─────────────────────────────────────────────────────────────────────────────

import readlineSync from 'readline-sync';
import { v4 as uuidv4 } from 'uuid';
import { UserProfile, Introduction } from '../data/types';
import { saveUser, saveIntroduction, getLiveUsers, getAllIntroductions } from '../data/store';
import {
  agentSay, header, info, muted, success, warn, blank, divider, tokenBar,
} from '../utils/formatter';
import { validateIntroMessage, sanitize } from '../utils/validator';
import { COPY } from './prompts';
import { awardTokens } from './coins';

const DAILY_TOKEN_LIMIT = 50;

// ─── Token management ─────────────────────────────────────────────────────────

function todayDate(): string {
  return new Date().toISOString().split('T')[0];
}

export function refreshTokensIfNewDay(user: UserProfile): UserProfile {
  const today = todayDate();
  if (user.dailyTokenState.date !== today) {
    user.dailyTokenState = { date: today, remaining: DAILY_TOKEN_LIMIT, limit: DAILY_TOKEN_LIMIT };
    saveUser(user);
  }
  return user;
}

export function hasTokens(user: UserProfile): boolean {
  const u = refreshTokensIfNewDay(user);
  return u.dailyTokenState.remaining > 0;
}

export function consumeToken(user: UserProfile): UserProfile {
  user = refreshTokensIfNewDay(user);
  if (user.dailyTokenState.remaining > 0) {
    user.dailyTokenState.remaining -= 1;
    saveUser(user);
  }
  return user;
}

export function showTokenStatus(user: UserProfile): void {
  user = refreshTokensIfNewDay(user);
  const { remaining, limit } = user.dailyTokenState;
  blank();
  info('Daily Introduction Tokens');
  tokenBar(remaining, limit);

  if (remaining === 0) {
    blank();
    agentSay(COPY.tokenEmpty);
    info('Ways to earn more tokens:');
    muted('  • Add a verified project');
    muted('  • Receive a recommendation');
    muted('  • Invite an active friend');
    muted('  • Maintain a daily login streak');
  }
}

// ─── Say Hi flow ──────────────────────────────────────────────────────────────

export function runSayHi(sender: UserProfile): UserProfile {
  header('Say Hi — Introduce Yourself');

  sender = refreshTokensIfNewDay(sender);

  if (!sender.isLive) {
    warn('You need a live profile before you can introduce yourself to others.');
    agentSay(COPY.profileIncomplete);
    return sender;
  }

  if (!hasTokens(sender)) {
    showTokenStatus(sender);
    return sender;
  }

  // Pick someone to say hi to
  const liveUsers = getLiveUsers().filter((u) => u.id !== sender.id);

  if (liveUsers.length === 0) {
    agentSay('No other live profiles yet. Invite friends to start connecting!');
    return sender;
  }

  // Show a short list
  agentSay(`There are ${liveUsers.length} people you can say hi to.`);
  info('Here are some creators you haven\'t met yet:\n');

  const candidates = liveUsers
    .filter((u) => !sender.introductionsSent.some((i) => i.toUserId === u.id))
    .slice(0, 10);

  if (candidates.length === 0) {
    agentSay('You\'ve introduced yourself to everyone available. Check back later!');
    return sender;
  }

  candidates.forEach((u, idx) => {
    console.log(`  [${idx + 1}] ${u.displayName} — ${u.tagline} (${u.city}, ${u.country})`);
  });

  blank();
  const choice = readlineSync.questionInt('Choose a number (or 0 to go back): ');
  if (choice === 0 || choice > candidates.length) return sender;

  const recipient = candidates[choice - 1];

  blank();
  agentSay(`You are saying hi to ${recipient.displayName}`);
  muted(`${recipient.tagline} — ${recipient.city}, ${recipient.country}`);
  blank();
  agentSay(COPY.firstHiTip);
  blank();

  let message = '';
  while (!validateIntroMessage(message)) {
    message = sanitize(
      readlineSync.question(`Start with "Hi ${recipient.firstName}," — your intro: `)
    );
    if (!validateIntroMessage(message)) {
      if (message.length > 160) warn('Too long. Keep it under 160 characters.');
      else if (/https?:\/\//i.test(message)) warn('No links in first introduction.');
      else warn('Too short. Tell them who you are and what you do.');
    }
  }

  const intro: Introduction = {
    id: uuidv4(),
    fromUserId: sender.id,
    toUserId: recipient.id,
    message,
    senderRole: sender.tagline,
    status: 'pending',
    createdAt: new Date().toISOString(),
  };

  // Consume token
  sender = consumeToken(sender);
  sender.introductionsSent.push(intro);
  saveUser(sender);

  // Add to recipient
  const recipientData = getLiveUsers().find((u) => u.id === recipient.id);
  if (recipientData) {
    recipientData.introductionsReceived.push(intro);
    saveUser(recipientData);
  }

  saveIntroduction(intro);

  blank();
  success(`Hi sent to ${recipient.displayName}!`);
  showTokenStatus(sender);

  return sender;
}

// ─── Inbox ────────────────────────────────────────────────────────────────────

export function runInbox(user: UserProfile): UserProfile {
  header('Your Introduction Inbox');

  const pending = user.introductionsReceived.filter((i) => i.status === 'pending');
  const accepted = user.introductionsReceived.filter((i) => i.status === 'accepted');

  if (pending.length === 0 && accepted.length === 0) {
    agentSay('Your inbox is empty. Share your profile and start getting introductions!');
    return user;
  }

  if (pending.length > 0) {
    info(`\nNew introductions (${pending.length}):\n`);
    pending.forEach((intro, idx) => {
      console.log(`  [${idx + 1}] ${intro.senderRole}`);
      muted(`       "${intro.message}"`);
    });

    blank();
    const choice = readlineSync.questionInt('Reply to one? Enter a number (or 0 to skip): ');
    if (choice > 0 && choice <= pending.length) {
      const selected = pending[choice - 1];
      const action = readlineSync.keyInSelect(
        ['Accept', 'Ignore'],
        'What do you want to do?',
        { cancel: false }
      );

      selected.status = action === 0 ? 'accepted' : 'ignored';

      // update in user's array
      const idx = user.introductionsReceived.findIndex((i) => i.id === selected.id);
      if (idx >= 0) user.introductionsReceived[idx] = selected;

      saveIntroduction(selected);
      saveUser(user);

      if (action === 0) {
        success('Introduction accepted! You can now continue the conversation.');
        // Reward the sender
        user = awardTokens(user, 2, 'Introduction accepted by ' + user.firstName);
      } else {
        muted('Introduction ignored.');
      }
    }
  }

  if (accepted.length > 0) {
    blank();
    divider();
    info(`Accepted connections (${accepted.length}):`);
    accepted.forEach((intro) => {
      console.log(`  • ${intro.senderRole}`);
      muted(`    "${intro.message.slice(0, 80)}${intro.message.length > 80 ? '…' : ''}"`);
    });
  }

  return user;
}
