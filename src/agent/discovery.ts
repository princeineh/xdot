// ─────────────────────────────────────────────────────────────────────────────
// DotX — Discovery Module
// Helps users find people across Africa by skill, country, city, category
// ─────────────────────────────────────────────────────────────────────────────

import readlineSync from 'readline-sync';
import { UserProfile, DiscoveryFilters, SkillCategory } from '../data/types';
import { getLiveUsers } from '../data/store';
import {
  agentSay, header, info, muted, blank, success, divider,
} from '../utils/formatter';
import { SKILL_CATEGORIES, AFRICAN_COUNTRIES, COPY } from './prompts';

// ─── Core filter engine ───────────────────────────────────────────────────────

export function filterUsers(filters: DiscoveryFilters): UserProfile[] {
  let users = getLiveUsers();

  if (filters.country) {
    users = users.filter(
      (u) => u.country.toLowerCase().includes(filters.country!.toLowerCase())
    );
  }

  if (filters.city) {
    users = users.filter(
      (u) => u.city.toLowerCase().includes(filters.city!.toLowerCase())
    );
  }

  if (filters.category) {
    users = users.filter((u) => u.primaryCategory === filters.category);
  }

  if (filters.minYearsExperience !== undefined) {
    users = users.filter((u) => u.yearsOfExperience >= filters.minYearsExperience!);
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

export function getTrending(limit = 5): UserProfile[] {
  return getLiveUsers()
    .sort((a, b) => b.introductionsReceived.length - a.introductionsReceived.length)
    .slice(0, limit);
}

// ─── Newest profiles ──────────────────────────────────────────────────────────

export function getNewest(limit = 5): UserProfile[] {
  return getLiveUsers()
    .sort((a, b) => new Date(b.joinedAt).getTime() - new Date(a.joinedAt).getTime())
    .slice(0, limit);
}

// ─── Show a user tile ─────────────────────────────────────────────────────────

function renderUserTile(user: UserProfile, idx: number): void {
  console.log(
    `  [${idx + 1}] ` +
    `\x1b[1m${user.displayName}\x1b[0m` +
    ` — ${user.tagline}`
  );
  muted(`       ${user.city}, ${user.country}  •  ${user.primaryCategory}  •  ${user.yearsOfExperience}y exp`);
  if (user.projects.length > 0) {
    muted(`       Projects: ${user.projects.length}  Recommendations: ${user.recommendations.length}`);
  }
}

// ─── Full discovery interactive flow ─────────────────────────────────────────

export function runDiscovery(viewer: UserProfile): void {
  header('Discover People Across Africa');
  agentSay(COPY.discoveryTip);

  const liveCount = getLiveUsers().length;
  info(`  ${liveCount} live creator${liveCount !== 1 ? 's' : ''} on DotX right now.`);

  blank();
  const modeChoice = readlineSync.keyInSelect(
    [
      'Browse trending creators',
      'Browse newest members',
      'Search by country',
      'Search by skill category',
      'Search by city',
      'Advanced filter',
    ],
    'How would you like to discover?',
    { cancel: 'Back' }
  );

  if (modeChoice === -1) return;

  let results: UserProfile[] = [];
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
      const countryIdx = readlineSync.keyInSelect(
        [...AFRICAN_COUNTRIES],
        'Choose a country:',
        { cancel: false }
      );
      const country = AFRICAN_COUNTRIES[countryIdx];
      results = filterUsers({ country });
      title = `Creators in ${country}`;
      break;
    }

    case 3: {
      const catIdx = readlineSync.keyInSelect(
        [...SKILL_CATEGORIES],
        'Choose a category:',
        { cancel: false }
      );
      const category = SKILL_CATEGORIES[catIdx] as SkillCategory;
      results = filterUsers({ category });
      title = `${category} Workers`;
      break;
    }

    case 4: {
      const city = readlineSync.question('Enter city name: ').trim();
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

  blank();
  divider();
  info(`  ${title}`);
  divider();

  if (results.length === 0) {
    agentSay('No profiles found for that search. Try a different filter.');
    return;
  }

  results.forEach((u, idx) => renderUserTile(u, idx));

  blank();
  const pick = readlineSync.questionInt(
    `View a full profile? Enter a number (1–${results.length}), or 0 to go back: `
  );

  if (pick > 0 && pick <= results.length) {
    showFullPublicProfile(results[pick - 1]);
  }
}

function runAdvancedFilter(): UserProfile[] {
  const filters: DiscoveryFilters = {};

  blank();
  info('Leave blank to skip a filter.');

  const countryInput = readlineSync.question('Country (or blank): ').trim();
  if (countryInput) filters.country = countryInput;

  const cityInput = readlineSync.question('City (or blank): ').trim();
  if (cityInput) filters.city = cityInput;

  const useCat = readlineSync.keyInYNStrict('Filter by skill category?');
  if (useCat) {
    const catIdx = readlineSync.keyInSelect(
      [...SKILL_CATEGORIES],
      'Category:',
      { cancel: false }
    );
    filters.category = SKILL_CATEGORIES[catIdx] as SkillCategory;
  }

  const minYearsInput = readlineSync.question('Min years of experience (or blank): ').trim();
  if (minYearsInput) filters.minYearsExperience = parseInt(minYearsInput, 10) || 0;

  const availableOnly = readlineSync.keyInYNStrict('Show available only?');
  filters.availableOnly = availableOnly;

  return filterUsers(filters);
}

function showFullPublicProfile(user: UserProfile): void {
  blank();
  divider();
  console.log(`\x1b[1m  ${user.displayName.toUpperCase()}\x1b[0m`);
  console.log(`  ${user.tagline}`);
  muted(`  ${user.city}, ${user.country}`);
  divider();

  info(`  Category:    ${user.primaryCategory}`);
  info(`  Experience:  ${user.yearsOfExperience} years`);
  info(`  Availability: ${user.availabilityStatus.replace(/_/g, ' ')}`);
  info(`  Projects:    ${user.projects.length}`);
  info(`  Recommendations: ${user.recommendations.length}`);

  if (user.skills.length > 0) {
    blank();
    info('  Skills:');
    user.skills.forEach((s) => muted(`    • ${s}`));
  }

  if (user.interests.length > 0) {
    blank();
    info('  Interests:');
    user.interests.forEach((i) => muted(`    • ${i}`));
  }

  if (user.projects.length > 0) {
    blank();
    info('  Projects:');
    user.projects.slice(0, 3).forEach((p) => {
      console.log(`    ◆ ${p.title} [${p.status}]`);
      muted(`      ${p.description.slice(0, 80)}${p.description.length > 80 ? '…' : ''}`);
    });
  }

  if (user.recommendations.length > 0) {
    blank();
    info('  Recommendations:');
    user.recommendations.slice(0, 2).forEach((r) => {
      muted(`    "${r.body.slice(0, 100)}"`);
      muted(`     — ${r.fromName}, ${r.fromRole}`);
    });
  }

  divider();
  success(`To say hi to ${user.firstName}, go to the Say Hi section.`);
}
