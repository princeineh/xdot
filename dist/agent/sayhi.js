"use strict";
// ─────────────────────────────────────────────────────────────────────────────
// DotX — Say Hi Module
// Handles: introduction system, daily token enforcement, inbox
// ─────────────────────────────────────────────────────────────────────────────
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.refreshTokensIfNewDay = refreshTokensIfNewDay;
exports.hasTokens = hasTokens;
exports.consumeToken = consumeToken;
exports.showTokenStatus = showTokenStatus;
exports.runSayHi = runSayHi;
exports.runInbox = runInbox;
const readline_sync_1 = __importDefault(require("readline-sync"));
const uuid_1 = require("uuid");
const store_1 = require("../data/store");
const formatter_1 = require("../utils/formatter");
const validator_1 = require("../utils/validator");
const prompts_1 = require("./prompts");
const coins_1 = require("./coins");
const DAILY_TOKEN_LIMIT = 50;
// ─── Token management ─────────────────────────────────────────────────────────
function todayDate() {
    return new Date().toISOString().split('T')[0];
}
function refreshTokensIfNewDay(user) {
    const today = todayDate();
    if (user.dailyTokenState.date !== today) {
        user.dailyTokenState = { date: today, remaining: DAILY_TOKEN_LIMIT, limit: DAILY_TOKEN_LIMIT };
        (0, store_1.saveUser)(user);
    }
    return user;
}
function hasTokens(user) {
    const u = refreshTokensIfNewDay(user);
    return u.dailyTokenState.remaining > 0;
}
function consumeToken(user) {
    user = refreshTokensIfNewDay(user);
    if (user.dailyTokenState.remaining > 0) {
        user.dailyTokenState.remaining -= 1;
        (0, store_1.saveUser)(user);
    }
    return user;
}
function showTokenStatus(user) {
    user = refreshTokensIfNewDay(user);
    const { remaining, limit } = user.dailyTokenState;
    (0, formatter_1.blank)();
    (0, formatter_1.info)('Daily Introduction Tokens');
    (0, formatter_1.tokenBar)(remaining, limit);
    if (remaining === 0) {
        (0, formatter_1.blank)();
        (0, formatter_1.agentSay)(prompts_1.COPY.tokenEmpty);
        (0, formatter_1.info)('Ways to earn more tokens:');
        (0, formatter_1.muted)('  • Add a verified project');
        (0, formatter_1.muted)('  • Receive a recommendation');
        (0, formatter_1.muted)('  • Invite an active friend');
        (0, formatter_1.muted)('  • Maintain a daily login streak');
    }
}
// ─── Say Hi flow ──────────────────────────────────────────────────────────────
function runSayHi(sender) {
    (0, formatter_1.header)('Say Hi — Introduce Yourself');
    sender = refreshTokensIfNewDay(sender);
    if (!sender.isLive) {
        (0, formatter_1.warn)('You need a live profile before you can introduce yourself to others.');
        (0, formatter_1.agentSay)(prompts_1.COPY.profileIncomplete);
        return sender;
    }
    if (!hasTokens(sender)) {
        showTokenStatus(sender);
        return sender;
    }
    // Pick someone to say hi to
    const liveUsers = (0, store_1.getLiveUsers)().filter((u) => u.id !== sender.id);
    if (liveUsers.length === 0) {
        (0, formatter_1.agentSay)('No other live profiles yet. Invite friends to start connecting!');
        return sender;
    }
    // Show a short list
    (0, formatter_1.agentSay)(`There are ${liveUsers.length} people you can say hi to.`);
    (0, formatter_1.info)('Here are some creators you haven\'t met yet:\n');
    const candidates = liveUsers
        .filter((u) => !sender.introductionsSent.some((i) => i.toUserId === u.id))
        .slice(0, 10);
    if (candidates.length === 0) {
        (0, formatter_1.agentSay)('You\'ve introduced yourself to everyone available. Check back later!');
        return sender;
    }
    candidates.forEach((u, idx) => {
        console.log(`  [${idx + 1}] ${u.displayName} — ${u.tagline} (${u.city}, ${u.country})`);
    });
    (0, formatter_1.blank)();
    const choice = readline_sync_1.default.questionInt('Choose a number (or 0 to go back): ');
    if (choice === 0 || choice > candidates.length)
        return sender;
    const recipient = candidates[choice - 1];
    (0, formatter_1.blank)();
    (0, formatter_1.agentSay)(`You are saying hi to ${recipient.displayName}`);
    (0, formatter_1.muted)(`${recipient.tagline} — ${recipient.city}, ${recipient.country}`);
    (0, formatter_1.blank)();
    (0, formatter_1.agentSay)(prompts_1.COPY.firstHiTip);
    (0, formatter_1.blank)();
    let message = '';
    while (!(0, validator_1.validateIntroMessage)(message)) {
        message = (0, validator_1.sanitize)(readline_sync_1.default.question(`Start with "Hi ${recipient.firstName}," — your intro: `));
        if (!(0, validator_1.validateIntroMessage)(message)) {
            if (message.length > 160)
                (0, formatter_1.warn)('Too long. Keep it under 160 characters.');
            else if (/https?:\/\//i.test(message))
                (0, formatter_1.warn)('No links in first introduction.');
            else
                (0, formatter_1.warn)('Too short. Tell them who you are and what you do.');
        }
    }
    const intro = {
        id: (0, uuid_1.v4)(),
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
    (0, store_1.saveUser)(sender);
    // Add to recipient
    const recipientData = (0, store_1.getLiveUsers)().find((u) => u.id === recipient.id);
    if (recipientData) {
        recipientData.introductionsReceived.push(intro);
        (0, store_1.saveUser)(recipientData);
    }
    (0, store_1.saveIntroduction)(intro);
    (0, formatter_1.blank)();
    (0, formatter_1.success)(`Hi sent to ${recipient.displayName}!`);
    showTokenStatus(sender);
    return sender;
}
// ─── Inbox ────────────────────────────────────────────────────────────────────
function runInbox(user) {
    (0, formatter_1.header)('Your Introduction Inbox');
    const pending = user.introductionsReceived.filter((i) => i.status === 'pending');
    const accepted = user.introductionsReceived.filter((i) => i.status === 'accepted');
    if (pending.length === 0 && accepted.length === 0) {
        (0, formatter_1.agentSay)('Your inbox is empty. Share your profile and start getting introductions!');
        return user;
    }
    if (pending.length > 0) {
        (0, formatter_1.info)(`\nNew introductions (${pending.length}):\n`);
        pending.forEach((intro, idx) => {
            console.log(`  [${idx + 1}] ${intro.senderRole}`);
            (0, formatter_1.muted)(`       "${intro.message}"`);
        });
        (0, formatter_1.blank)();
        const choice = readline_sync_1.default.questionInt('Reply to one? Enter a number (or 0 to skip): ');
        if (choice > 0 && choice <= pending.length) {
            const selected = pending[choice - 1];
            const action = readline_sync_1.default.keyInSelect(['Accept', 'Ignore'], 'What do you want to do?', { cancel: false });
            selected.status = action === 0 ? 'accepted' : 'ignored';
            // update in user's array
            const idx = user.introductionsReceived.findIndex((i) => i.id === selected.id);
            if (idx >= 0)
                user.introductionsReceived[idx] = selected;
            (0, store_1.saveIntroduction)(selected);
            (0, store_1.saveUser)(user);
            if (action === 0) {
                (0, formatter_1.success)('Introduction accepted! You can now continue the conversation.');
                // Reward the sender
                user = (0, coins_1.awardTokens)(user, 2, 'Introduction accepted by ' + user.firstName);
            }
            else {
                (0, formatter_1.muted)('Introduction ignored.');
            }
        }
    }
    if (accepted.length > 0) {
        (0, formatter_1.blank)();
        (0, formatter_1.divider)();
        (0, formatter_1.info)(`Accepted connections (${accepted.length}):`);
        accepted.forEach((intro) => {
            console.log(`  • ${intro.senderRole}`);
            (0, formatter_1.muted)(`    "${intro.message.slice(0, 80)}${intro.message.length > 80 ? '…' : ''}"`);
        });
    }
    return user;
}
//# sourceMappingURL=sayhi.js.map