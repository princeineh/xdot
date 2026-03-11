"use strict";
// ─────────────────────────────────────────────────────────────────────────────
// DotX — Discovery Module
// Helps users find people across Africa by skill, country, city, category
// ─────────────────────────────────────────────────────────────────────────────
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.filterUsers = filterUsers;
exports.getTrending = getTrending;
exports.getNewest = getNewest;
exports.runDiscovery = runDiscovery;
const readline_sync_1 = __importDefault(require("readline-sync"));
const store_1 = require("../data/store");
const formatter_1 = require("../utils/formatter");
const prompts_1 = require("./prompts");
// ─── Core filter engine ───────────────────────────────────────────────────────
function filterUsers(filters) {
    let users = (0, store_1.getLiveUsers)();
    if (filters.country) {
        users = users.filter((u) => u.country.toLowerCase().includes(filters.country.toLowerCase()));
    }
    if (filters.city) {
        users = users.filter((u) => u.city.toLowerCase().includes(filters.city.toLowerCase()));
    }
    if (filters.category) {
        users = users.filter((u) => u.primaryCategory === filters.category);
    }
    if (filters.minYearsExperience !== undefined) {
        users = users.filter((u) => u.yearsOfExperience >= filters.minYearsExperience);
    }
    if (filters.availableOnly) {
        users = users.filter((u) => u.availabilityStatus === 'available');
    }
    if (filters.verifiedOnly) {
        users = users.filter((u) => u.badges.length > 0);
    }
    return users;
}
// ─── Trending (most introductions received this week) ─────────────────────────
function getTrending(limit = 5) {
    return (0, store_1.getLiveUsers)()
        .sort((a, b) => b.introductionsReceived.length - a.introductionsReceived.length)
        .slice(0, limit);
}
// ─── Newest profiles ──────────────────────────────────────────────────────────
function getNewest(limit = 5) {
    return (0, store_1.getLiveUsers)()
        .sort((a, b) => new Date(b.joinedAt).getTime() - new Date(a.joinedAt).getTime())
        .slice(0, limit);
}
// ─── Show a user tile ─────────────────────────────────────────────────────────
function renderUserTile(user, idx) {
    console.log(`  [${idx + 1}] ` +
        `\x1b[1m${user.displayName}\x1b[0m` +
        ` — ${user.tagline}`);
    (0, formatter_1.muted)(`       ${user.city}, ${user.country}  •  ${user.primaryCategory}  •  ${user.yearsOfExperience}y exp`);
    if (user.projects.length > 0) {
        (0, formatter_1.muted)(`       Projects: ${user.projects.length}  Recommendations: ${user.recommendations.length}`);
    }
}
// ─── Full discovery interactive flow ─────────────────────────────────────────
function runDiscovery(viewer) {
    (0, formatter_1.header)('Discover People Across Africa');
    (0, formatter_1.agentSay)(prompts_1.COPY.discoveryTip);
    const liveCount = (0, store_1.getLiveUsers)().length;
    (0, formatter_1.info)(`  ${liveCount} live creator${liveCount !== 1 ? 's' : ''} on DotX right now.`);
    (0, formatter_1.blank)();
    const modeChoice = readline_sync_1.default.keyInSelect([
        'Browse trending creators',
        'Browse newest members',
        'Search by country',
        'Search by skill category',
        'Search by city',
        'Advanced filter',
    ], 'How would you like to discover?', { cancel: 'Back' });
    if (modeChoice === -1)
        return;
    let results = [];
    let title = '';
    switch (modeChoice) {
        case 0: {
            results = getTrending(10);
            title = 'Trending Creators';
            break;
        }
        case 1: {
            results = getNewest(10);
            title = 'Newest Members';
            break;
        }
        case 2: {
            const countryIdx = readline_sync_1.default.keyInSelect([...prompts_1.AFRICAN_COUNTRIES], 'Choose a country:', { cancel: false });
            const country = prompts_1.AFRICAN_COUNTRIES[countryIdx];
            results = filterUsers({ country });
            title = `Creators in ${country}`;
            break;
        }
        case 3: {
            const catIdx = readline_sync_1.default.keyInSelect([...prompts_1.SKILL_CATEGORIES], 'Choose a category:', { cancel: false });
            const category = prompts_1.SKILL_CATEGORIES[catIdx];
            results = filterUsers({ category });
            title = `${category} Workers`;
            break;
        }
        case 4: {
            const city = readline_sync_1.default.question('Enter city name: ').trim();
            results = filterUsers({ city });
            title = `Creators in ${city}`;
            break;
        }
        case 5: {
            results = runAdvancedFilter();
            title = 'Filtered Results';
            break;
        }
    }
    // Exclude viewing user
    results = results.filter((u) => u.id !== viewer.id);
    (0, formatter_1.blank)();
    (0, formatter_1.divider)();
    (0, formatter_1.info)(`  ${title}`);
    (0, formatter_1.divider)();
    if (results.length === 0) {
        (0, formatter_1.agentSay)('No profiles found for that search. Try a different filter.');
        return;
    }
    results.forEach((u, idx) => renderUserTile(u, idx));
    (0, formatter_1.blank)();
    const pick = readline_sync_1.default.questionInt(`View a full profile? Enter a number (1–${results.length}), or 0 to go back: `);
    if (pick > 0 && pick <= results.length) {
        showFullPublicProfile(results[pick - 1]);
    }
}
function runAdvancedFilter() {
    const filters = {};
    (0, formatter_1.blank)();
    (0, formatter_1.info)('Leave blank to skip a filter.');
    const countryInput = readline_sync_1.default.question('Country (or blank): ').trim();
    if (countryInput)
        filters.country = countryInput;
    const cityInput = readline_sync_1.default.question('City (or blank): ').trim();
    if (cityInput)
        filters.city = cityInput;
    const useCat = readline_sync_1.default.keyInYNStrict('Filter by skill category?');
    if (useCat) {
        const catIdx = readline_sync_1.default.keyInSelect([...prompts_1.SKILL_CATEGORIES], 'Category:', { cancel: false });
        filters.category = prompts_1.SKILL_CATEGORIES[catIdx];
    }
    const minYearsInput = readline_sync_1.default.question('Min years of experience (or blank): ').trim();
    if (minYearsInput)
        filters.minYearsExperience = parseInt(minYearsInput, 10) || 0;
    const availableOnly = readline_sync_1.default.keyInYNStrict('Show available only?');
    filters.availableOnly = availableOnly;
    return filterUsers(filters);
}
function showFullPublicProfile(user) {
    (0, formatter_1.blank)();
    (0, formatter_1.divider)();
    console.log(`\x1b[1m  ${user.displayName.toUpperCase()}\x1b[0m`);
    console.log(`  ${user.tagline}`);
    (0, formatter_1.muted)(`  ${user.city}, ${user.country}`);
    (0, formatter_1.divider)();
    (0, formatter_1.info)(`  Category:    ${user.primaryCategory}`);
    (0, formatter_1.info)(`  Experience:  ${user.yearsOfExperience} years`);
    (0, formatter_1.info)(`  Availability: ${user.availabilityStatus.replace(/_/g, ' ')}`);
    (0, formatter_1.info)(`  Projects:    ${user.projects.length}`);
    (0, formatter_1.info)(`  Recommendations: ${user.recommendations.length}`);
    if (user.skills.length > 0) {
        (0, formatter_1.blank)();
        (0, formatter_1.info)('  Skills:');
        user.skills.forEach((s) => (0, formatter_1.muted)(`    • ${s}`));
    }
    if (user.interests.length > 0) {
        (0, formatter_1.blank)();
        (0, formatter_1.info)('  Interests:');
        user.interests.forEach((i) => (0, formatter_1.muted)(`    • ${i}`));
    }
    if (user.projects.length > 0) {
        (0, formatter_1.blank)();
        (0, formatter_1.info)('  Projects:');
        user.projects.slice(0, 3).forEach((p) => {
            console.log(`    ◆ ${p.title} [${p.status}]`);
            (0, formatter_1.muted)(`      ${p.description.slice(0, 80)}${p.description.length > 80 ? '…' : ''}`);
        });
    }
    if (user.recommendations.length > 0) {
        (0, formatter_1.blank)();
        (0, formatter_1.info)('  Recommendations:');
        user.recommendations.slice(0, 2).forEach((r) => {
            (0, formatter_1.muted)(`    "${r.body.slice(0, 100)}"`);
            (0, formatter_1.muted)(`     — ${r.fromName}, ${r.fromRole}`);
        });
    }
    (0, formatter_1.divider)();
    (0, formatter_1.success)(`To say hi to ${user.firstName}, go to the Say Hi section.`);
}
//# sourceMappingURL=discovery.js.map