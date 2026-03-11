#!/usr/bin/env node
"use strict";
// ─────────────────────────────────────────────────────────────────────────────
// DotX / iFarm Africa — Platform Agent
// Africa, introduce yourself.
// ─────────────────────────────────────────────────────────────────────────────
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const readline_sync_1 = __importDefault(require("readline-sync"));
const onboarding_1 = require("./onboarding");
const sayhi_1 = require("./sayhi");
const discovery_1 = require("./discovery");
const coins_1 = require("./coins");
const tracker_1 = require("./tracker");
const profile_1 = require("./profile");
const formatter_1 = require("../utils/formatter");
const prompts_1 = require("./prompts");
// ─── Boot splash ──────────────────────────────────────────────────────────────
function renderSplash() {
    console.clear();
    console.log('\x1b[1;36m');
    console.log('  ██████╗  ██████╗ ████████╗██╗  ██╗');
    console.log('  ██╔══██╗██╔═══██╗╚══██╔══╝╚██╗██╔╝');
    console.log('  ██║  ██║██║   ██║   ██║    ╚███╔╝ ');
    console.log('  ██║  ██║██║   ██║   ██║    ██╔██╗ ');
    console.log('  ██████╔╝╚██████╔╝   ██║   ██╔╝ ██╗');
    console.log('  ╚═════╝  ╚═════╝    ╚═╝   ╚═╝  ╚═╝');
    console.log('\x1b[0m');
    console.log('  \x1b[2miFarm Africa  |  Continental Creator Network\x1b[0m');
    console.log('  \x1b[33m' + prompts_1.TAGLINES[0] + '\x1b[0m');
    (0, formatter_1.blank)();
}
// ─── Auth gate ────────────────────────────────────────────────────────────────
function runAuthMenu() {
    (0, formatter_1.header)('DotX — Get Started');
    (0, formatter_1.blank)();
    const choice = readline_sync_1.default.keyInSelect(['Create a new account', 'Log in'], 'Welcome. What would you like to do?', { cancel: 'Exit' });
    if (choice === -1)
        return null;
    if (choice === 0)
        return (0, onboarding_1.runOnboarding)();
    if (choice === 1)
        return (0, onboarding_1.loginUser)();
    return null;
}
// ─── Home screen ──────────────────────────────────────────────────────────────
function renderHomeScreen(user) {
    console.clear();
    (0, formatter_1.divider)();
    (0, formatter_1.agentSay)((0, prompts_1.dailyGreeting)(user.firstName));
    (0, formatter_1.divider)();
    (0, formatter_1.blank)();
    (0, formatter_1.info)(`  ⬡ Coins: ${user.coins}    ◈ Tokens today: ${user.dailyTokenState.remaining}/${user.dailyTokenState.limit}`);
    if (!user.isLive) {
        (0, formatter_1.warn)(`  Profile score: ${user.profileCompletionScore}% — not live yet`);
    }
    else {
        (0, formatter_1.muted)(`  Profile score: ${user.profileCompletionScore}%  ✓ Live`);
    }
    (0, formatter_1.blank)();
    (0, formatter_1.info)('  What would you like to do?');
    (0, formatter_1.blank)();
    prompts_1.HOME_OPTIONS.forEach((opt) => {
        console.log(`  [${opt.key}] ${opt.label}`);
    });
    (0, formatter_1.blank)();
}
// ─── Main loop ────────────────────────────────────────────────────────────────
async function main() {
    renderSplash();
    let user = runAuthMenu();
    if (!user) {
        console.log('\nGoodbye. Africa waits for your introduction.\n');
        process.exit(0);
    }
    // Daily login reward
    const today = new Date().toISOString().split('T')[0];
    const wasActiveToday = user.lastActiveAt.startsWith(today);
    if (!wasActiveToday) {
        user = (0, coins_1.rewardDailyLogin)(user);
        (0, formatter_1.agentSay)(`Daily login bonus applied. +2 coins, +3 tokens.`);
    }
    // Refresh tokens for new day
    user = (0, sayhi_1.refreshTokensIfNewDay)(user);
    (0, tracker_1.logDailyActivity)(user);
    // If newly went live, reward
    if (user.isLive && user.profileCompletionScore >= 60) {
        const alreadyRewarded = user.coinLedger.some((e) => e.reason === 'Profile went live');
        if (!alreadyRewarded) {
            user = (0, coins_1.rewardProfileLive)(user);
            (0, formatter_1.success)('Your profile is live! You earned 30 coins.');
        }
    }
    let running = true;
    while (running) {
        renderHomeScreen(user);
        const input = readline_sync_1.default.question('  › ').trim();
        switch (input) {
            case '1': {
                user = (0, tracker_1.runAddProject)(user);
                readline_sync_1.default.question('\nPress Enter to continue...');
                break;
            }
            case '2': {
                user = (0, tracker_1.runUpdateProject)(user);
                readline_sync_1.default.question('\nPress Enter to continue...');
                break;
            }
            case '3': {
                if (!user.isLive) {
                    (0, formatter_1.blank)();
                    (0, formatter_1.warn)('Complete your profile to go live before sending introductions.');
                    (0, profile_1.checkLiveStatus)(user);
                    readline_sync_1.default.question('\nPress Enter to continue...');
                }
                else {
                    user = (0, sayhi_1.runSayHi)(user);
                    readline_sync_1.default.question('\nPress Enter to continue...');
                }
                break;
            }
            case '4': {
                (0, discovery_1.runDiscovery)(user);
                readline_sync_1.default.question('\nPress Enter to continue...');
                break;
            }
            case '5': {
                const viewChoice = readline_sync_1.default.keyInSelect(['View profile card', 'View stat sheet', 'Check live status', 'Back'], 'Profile view:', { cancel: false });
                if (viewChoice === 0)
                    (0, profile_1.showProfileCard)(user);
                if (viewChoice === 1)
                    (0, profile_1.showStatSheet)(user);
                if (viewChoice === 2)
                    (0, profile_1.checkLiveStatus)(user);
                readline_sync_1.default.question('\nPress Enter to continue...');
                break;
            }
            case '6': {
                user = (0, sayhi_1.runInbox)(user);
                readline_sync_1.default.question('\nPress Enter to continue...');
                break;
            }
            case '7': {
                user = (0, coins_1.runWallet)(user);
                readline_sync_1.default.question('\nPress Enter to continue...');
                break;
            }
            case '8': {
                (0, tracker_1.runInvite)(user);
                readline_sync_1.default.question('\nPress Enter to continue...');
                break;
            }
            case '0': {
                running = false;
                break;
            }
            default: {
                (0, formatter_1.agentSay)('Enter a number from the menu above.');
                break;
            }
        }
    }
    (0, formatter_1.blank)();
    (0, formatter_1.divider)();
    (0, formatter_1.agentSay)(`Until next time, ${user.firstName}. Keep creating.`);
    (0, formatter_1.muted)('Africa, introduce yourself.');
    (0, formatter_1.divider)();
    (0, formatter_1.blank)();
}
main().catch((err) => {
    console.error('DotX Agent crashed:', err);
    process.exit(1);
});
//# sourceMappingURL=index.js.map