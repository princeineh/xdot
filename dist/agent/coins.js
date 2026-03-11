"use strict";
// ─────────────────────────────────────────────────────────────────────────────
// DotX — Coins & Tokens Module
// Handles: earning, spending, referral rewards, token top-ups
// ─────────────────────────────────────────────────────────────────────────────
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.awardCoins = awardCoins;
exports.awardTokens = awardTokens;
exports.processReferralSignup = processReferralSignup;
exports.processReferralActive = processReferralActive;
exports.rewardProjectAdded = rewardProjectAdded;
exports.rewardRecommendationReceived = rewardRecommendationReceived;
exports.rewardDailyLogin = rewardDailyLogin;
exports.rewardProfileLive = rewardProfileLive;
exports.spendCoins = spendCoins;
exports.buyTokensWithCoins = buyTokensWithCoins;
exports.runWallet = runWallet;
const readline_sync_1 = __importDefault(require("readline-sync"));
const store_1 = require("../data/store");
const formatter_1 = require("../utils/formatter");
const prompts_1 = require("./prompts");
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
function awardCoins(user, amount, reason) {
    const entry = {
        id: `coin_${Date.now()}_${Math.random().toString(36).slice(2)}`,
        amount,
        reason,
        createdAt: new Date().toISOString(),
    };
    user.coins += amount;
    user.coinLedger.push(entry);
    (0, store_1.saveUser)(user);
    return user;
}
// ─── Award tokens ─────────────────────────────────────────────────────────────
function awardTokens(user, amount, reason) {
    user.dailyTokenState.remaining = Math.min(user.dailyTokenState.remaining + amount, user.dailyTokenState.limit);
    (0, store_1.saveUser)(user);
    (0, formatter_1.agentSay)(prompts_1.COPY.tokenEarned(amount, reason));
    return user;
}
// ─── Referral chain rewards ───────────────────────────────────────────────────
/**
 * Call this when a new user signs up via invite code.
 * Awards coins to the referrer.
 */
function processReferralSignup(newUser) {
    if (!newUser.invitedByUserId)
        return;
    const referrer = (0, store_1.getUserById)(newUser.invitedByUserId);
    if (!referrer)
        return;
    referrer.invitedUsers.push(newUser.id);
    const updated = awardCoins(referrer, COIN_REWARDS.inviteeSigned, `${newUser.displayName} joined via your invite`);
    (0, store_1.saveUser)(updated);
    (0, formatter_1.success)(`Your invite link brought ${newUser.displayName} to DotX!`);
}
/**
 * Call this when an invited user completes 7 days of activity.
 * Awards further coins to the referrer.
 */
function processReferralActive(referrerId, inviteeName) {
    const referrer = (0, store_1.getUserById)(referrerId);
    if (!referrer)
        return;
    awardCoins(referrer, COIN_REWARDS.inviteeActive7Days, `${inviteeName} became active (7-day)`);
    awardTokens(referrer, TOKEN_REWARDS.inviteeActive, `${inviteeName} is now active`);
}
// ─── Platform activity rewards ────────────────────────────────────────────────
function rewardProjectAdded(user) {
    user = awardCoins(user, COIN_REWARDS.projectAdded, 'Project added');
    user = awardTokens(user, TOKEN_REWARDS.projectAdded, 'Project added');
    return user;
}
function rewardRecommendationReceived(user) {
    user = awardCoins(user, COIN_REWARDS.recommendationReceived, 'Recommendation received');
    user = awardTokens(user, TOKEN_REWARDS.recommendationReceived, 'Recommendation received');
    return user;
}
function rewardDailyLogin(user) {
    user = awardCoins(user, COIN_REWARDS.dailyLogin, 'Daily login');
    user = awardTokens(user, TOKEN_REWARDS.dailyLogin, 'Daily login');
    return user;
}
function rewardProfileLive(user) {
    user = awardCoins(user, COIN_REWARDS.profileLive, 'Profile went live');
    return user;
}
// ─── Spend coins ──────────────────────────────────────────────────────────────
function spendCoins(user, amount, reason) {
    if (user.coins < amount) {
        return { user, success: false };
    }
    const entry = {
        id: `coin_${Date.now()}`,
        amount: -amount,
        reason,
        createdAt: new Date().toISOString(),
    };
    user.coins -= amount;
    user.coinLedger.push(entry);
    (0, store_1.saveUser)(user);
    return { user, success: true };
}
// ─── Buy tokens with coins ────────────────────────────────────────────────────
const TOKEN_BUNDLE_COST = 10; // 10 coins = 20 more tokens
const TOKEN_BUNDLE_AMOUNT = 20;
function buyTokensWithCoins(user) {
    const result = spendCoins(user, TOKEN_BUNDLE_COST, 'Bought 20 extra intro tokens');
    if (!result.success) {
        (0, formatter_1.warn)(`Not enough coins. You need ${TOKEN_BUNDLE_COST} coins. You have ${user.coins}.`);
        return user;
    }
    user = result.user;
    user = awardTokens(user, TOKEN_BUNDLE_AMOUNT, 'Token bundle purchased');
    (0, formatter_1.success)(`Bought ${TOKEN_BUNDLE_AMOUNT} extra introduction tokens!`);
    return user;
}
// ─── Wallet screen ────────────────────────────────────────────────────────────
function runWallet(user) {
    (0, formatter_1.header)('Coins & Tokens Wallet');
    (0, formatter_1.blank)();
    (0, formatter_1.info)(`  ⬡ Coins balance       ${user.coins}`);
    (0, formatter_1.info)(`  ◈ Tokens today        ${user.dailyTokenState.remaining} / ${user.dailyTokenState.limit}`);
    (0, formatter_1.blank)();
    (0, formatter_1.divider)();
    (0, formatter_1.info)('How to earn more coins:');
    (0, formatter_1.muted)('  • Invite friends who join                 +15 coins');
    (0, formatter_1.muted)('  • Invited friend stays active 7 days      +25 coins');
    (0, formatter_1.muted)('  • Receive a recommendation                +10 coins');
    (0, formatter_1.muted)('  • Add a new project                        +5 coins');
    (0, formatter_1.muted)('  • Log in daily                             +2 coins');
    (0, formatter_1.blank)();
    (0, formatter_1.info)('How to spend coins:');
    (0, formatter_1.muted)(`  • Buy 20 extra tokens                    ${TOKEN_BUNDLE_COST} coins`);
    (0, formatter_1.muted)('  • Boost profile in discovery             20 coins');
    (0, formatter_1.muted)('  • Boost a project                        15 coins');
    (0, formatter_1.blank)();
    (0, formatter_1.divider)();
    if (user.coinLedger.length > 0) {
        (0, formatter_1.info)('Recent activity:');
        user.coinLedger
            .slice(-5)
            .reverse()
            .forEach((entry) => {
            const sign = entry.amount >= 0 ? '+' : '';
            console.log(`  ${sign}${entry.amount}  ${entry.reason}`);
        });
    }
    (0, formatter_1.blank)();
    const action = readline_sync_1.default.keyInSelect([`Buy 20 tokens for ${TOKEN_BUNDLE_COST} coins`, 'Back'], 'What would you like to do?', { cancel: false });
    if (action === 0) {
        user = buyTokensWithCoins(user);
    }
    return user;
}
//# sourceMappingURL=coins.js.map