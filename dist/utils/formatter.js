"use strict";
// ─────────────────────────────────────────────────────────────────────────────
// DotX — Terminal Formatter
// ─────────────────────────────────────────────────────────────────────────────
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.header = header;
exports.subheader = subheader;
exports.info = info;
exports.muted = muted;
exports.success = success;
exports.warn = warn;
exports.error = error;
exports.agentSay = agentSay;
exports.prompt = prompt;
exports.tag = tag;
exports.badge = badge;
exports.tokenBar = tokenBar;
exports.divider = divider;
exports.blank = blank;
exports.renderProfileCard = renderProfileCard;
exports.renderStatSheet = renderStatSheet;
const chalk_1 = __importDefault(require("chalk"));
const DIVIDER = chalk_1.default.gray('─'.repeat(52));
function header(text) {
    console.log('');
    console.log(chalk_1.default.bold.cyan(text));
    console.log(DIVIDER);
}
function subheader(text) {
    console.log('');
    console.log(chalk_1.default.bold.white(text));
}
function info(text) {
    console.log(chalk_1.default.white(text));
}
function muted(text) {
    console.log(chalk_1.default.gray(text));
}
function success(text) {
    console.log(chalk_1.default.green('✓ ' + text));
}
function warn(text) {
    console.log(chalk_1.default.yellow('⚠ ' + text));
}
function error(text) {
    console.log(chalk_1.default.red('✗ ' + text));
}
function agentSay(text) {
    console.log('');
    console.log(chalk_1.default.bold.cyan('DotX  ') + chalk_1.default.white(text));
}
function prompt(label) {
    return chalk_1.default.cyan('› ') + chalk_1.default.white(label + ': ');
}
function tag(text) {
    return chalk_1.default.bgCyan.black(` ${text} `);
}
function badge(text) {
    return chalk_1.default.bgGreen.black(` ${text} `);
}
function tokenBar(remaining, total) {
    const filled = Math.round((remaining / total) * 20);
    const bar = '█'.repeat(filled) + '░'.repeat(20 - filled);
    console.log(chalk_1.default.cyan(`  Tokens  [${bar}] ${remaining}/${total}`));
}
function divider() {
    console.log(DIVIDER);
}
function blank() {
    console.log('');
}
function renderProfileCard(user) {
    blank();
    console.log(DIVIDER);
    console.log(chalk_1.default.bold.white(`  ${user.displayName.toUpperCase()}`));
    console.log(chalk_1.default.cyan(`  ${user.tagline}`));
    console.log(chalk_1.default.gray(`  ${user.city}, ${user.country}`));
    console.log(DIVIDER);
    console.log(chalk_1.default.white(`  Category   `) + chalk_1.default.cyan(user.primaryCategory));
    console.log(chalk_1.default.white(`  Experience `) + chalk_1.default.cyan(`${user.yearsOfExperience} years`));
    console.log(chalk_1.default.white(`  Projects   `) + chalk_1.default.cyan(user.projects.length.toString()));
    console.log(chalk_1.default.white(`  Referrals  `) + chalk_1.default.cyan(user.invitedUsers.length.toString()));
    console.log(chalk_1.default.white(`  Coins      `) + chalk_1.default.yellow(`⬡ ${user.coins}`));
    if (user.skills.length > 0) {
        blank();
        console.log(chalk_1.default.bold.white('  Skills'));
        user.skills.forEach((s) => console.log(chalk_1.default.gray('  • ') + chalk_1.default.white(s)));
    }
    if (user.interests.length > 0) {
        blank();
        console.log(chalk_1.default.bold.white('  Interests'));
        user.interests.forEach((i) => console.log(chalk_1.default.gray('  • ') + chalk_1.default.white(i)));
    }
    if (user.recommendations.length > 0) {
        blank();
        console.log(chalk_1.default.bold.white(`  Recommendations (${user.recommendations.length})`));
        user.recommendations.slice(0, 2).forEach((r) => {
            console.log(chalk_1.default.gray(`  "${r.body.slice(0, 80)}${r.body.length > 80 ? '…' : ''}"`));
            console.log(chalk_1.default.cyan(`   — ${r.fromName}, ${r.fromRole}`));
        });
    }
    if (user.badges.length > 0) {
        blank();
        console.log(chalk_1.default.bold.white('  Badges'));
        user.badges.forEach((b) => {
            const label = b.replace(/_/g, ' ');
            process.stdout.write('  ' + badge(label) + ' ');
        });
        blank();
    }
    console.log(DIVIDER);
}
function renderStatSheet(user) {
    blank();
    console.log(DIVIDER);
    console.log(chalk_1.default.bold.yellow('  CREATOR STAT SHEET'));
    console.log(DIVIDER);
    console.log(chalk_1.default.white(`  Name         `) + chalk_1.default.bold.white(user.displayName));
    console.log(chalk_1.default.white(`  Role         `) + chalk_1.default.cyan(user.tagline));
    console.log(chalk_1.default.white(`  Location     `) + chalk_1.default.white(`${user.city}, ${user.country}`));
    console.log(chalk_1.default.white(`  Category     `) + chalk_1.default.cyan(user.primaryCategory));
    console.log(chalk_1.default.white(`  Experience   `) + chalk_1.default.white(`${user.yearsOfExperience} years`));
    console.log(DIVIDER);
    console.log(chalk_1.default.white(`  Projects created      `) + chalk_1.default.bold.white(user.projects.filter((p) => p.status === 'completed').length.toString()));
    console.log(chalk_1.default.white(`  Ongoing projects      `) + chalk_1.default.bold.white(user.projects.filter((p) => p.status === 'ongoing').length.toString()));
    console.log(chalk_1.default.white(`  Recommendations       `) + chalk_1.default.bold.white(user.recommendations.length.toString()));
    console.log(chalk_1.default.white(`  Introductions sent    `) + chalk_1.default.bold.white(user.introductionsSent.length.toString()));
    console.log(chalk_1.default.white(`  Introductions rx'd    `) + chalk_1.default.bold.white(user.introductionsReceived.length.toString()));
    console.log(chalk_1.default.white(`  Friends invited       `) + chalk_1.default.bold.white(user.invitedUsers.length.toString()));
    console.log(chalk_1.default.white(`  Coins balance         `) + chalk_1.default.bold.yellow(`⬡ ${user.coins}`));
    console.log(DIVIDER);
    console.log(chalk_1.default.white(`  Profile score  `) + progressBar(user.profileCompletionScore, 100));
    console.log(DIVIDER);
    blank();
}
function progressBar(value, max) {
    const pct = Math.min(Math.round((value / max) * 100), 100);
    const filled = Math.round(pct / 5);
    const bar = '█'.repeat(filled) + '░'.repeat(20 - filled);
    const color = pct >= 80 ? chalk_1.default.green : pct >= 60 ? chalk_1.default.yellow : chalk_1.default.red;
    return color(`[${bar}] ${pct}%`);
}
//# sourceMappingURL=formatter.js.map