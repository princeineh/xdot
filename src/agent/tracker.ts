// ─────────────────────────────────────────────────────────────────────────────
// DotX — Activity Tracker & Project Manager
// Handles: adding projects, tracking activity, daily encouragement prompt
// ─────────────────────────────────────────────────────────────────────────────

import readlineSync from 'readline-sync';
import { v4 as uuidv4 } from 'uuid';
import { UserProfile, Project, ProjectStatus, SkillCategory } from '../data/types';
import { saveUser } from '../data/store';
import { syncProfileStatus } from './profile';
import { rewardProjectAdded } from './coins';
import {
  agentSay, header, info, muted, success, warn, blank, divider,
} from '../utils/formatter';
import { sanitize } from '../utils/validator';
import { SKILL_CATEGORIES, COPY } from './prompts';

// ─── Add a project ────────────────────────────────────────────────────────────

export function runAddProject(user: UserProfile): UserProfile {
  header('Share Your Work');
  agentSay(COPY.projectTip);
  blank();

  const title = sanitize(readlineSync.question('Project title: '));
  if (!title || title.length < 3) {
    warn('Project title is too short.');
    return user;
  }

  const description = sanitize(readlineSync.question('What did you make / do? (1–2 sentences): '));
  if (!description || description.length < 10) {
    warn('Tell us a bit more about the project.');
    return user;
  }

  const catIdx = readlineSync.keyInSelect(
    [...SKILL_CATEGORIES],
    'Category:',
    { cancel: false }
  );
  const category = SKILL_CATEGORIES[catIdx] as SkillCategory;

  const statusChoice = readlineSync.keyInSelect(
    ['Completed', 'Ongoing'],
    'Project status:',
    { cancel: false }
  );
  const status: ProjectStatus = statusChoice === 0 ? 'completed' : 'ongoing';

  const tagsInput = sanitize(
    readlineSync.question('Tags (comma-separated, e.g. leather, custom, local): ')
  );
  const tags = tagsInput.split(',').map((t) => t.trim()).filter((t) => t.length > 1).slice(0, 8);

  const location = sanitize(readlineSync.question(`City/location of this project [${user.city}]: `)) || user.city;

  const project: Project = {
    id: uuidv4(),
    title,
    description,
    category,
    status,
    tags,
    location,
    collaborators: [],
    startedAt: new Date().toISOString(),
    completedAt: status === 'completed' ? new Date().toISOString() : undefined,
    endorsements: 0,
  };

  user.projects.push(project);
  user = syncProfileStatus(user);
  user = rewardProjectAdded(user);

  blank();
  success(`Project "${title}" added!`);
  agentSay(COPY.coinEarned(5, 'project added'));

  return user;
}

// ─── Continue / update an ongoing project ─────────────────────────────────────

export function runUpdateProject(user: UserProfile): UserProfile {
  const ongoing = user.projects.filter((p) => p.status === 'ongoing');

  if (ongoing.length === 0) {
    agentSay('You have no ongoing projects. Would you like to add one?');
    const yes = readlineSync.keyInYNStrict('Add new project?');
    if (yes) return runAddProject(user);
    return user;
  }

  header('Continue a Project');

  ongoing.forEach((p, idx) => {
    console.log(`  [${idx + 1}] ${p.title}`);
    muted(`       ${p.description.slice(0, 80)}`);
    muted(`       Tags: ${p.tags.join(', ')} — Location: ${p.location}`);
  });

  blank();
  const choice = readlineSync.questionInt(`Select a project to update (1–${ongoing.length}): `);
  if (choice < 1 || choice > ongoing.length) {
    warn('Invalid selection.');
    return user;
  }

  const project = ongoing[choice - 1];
  blank();

  const action = readlineSync.keyInSelect(
    ['Mark as completed', 'Update description', 'Add tags', 'Back'],
    'What do you want to do?',
    { cancel: false }
  );

  if (action === 0) {
    project.status = 'completed';
    project.completedAt = new Date().toISOString();
    success(`"${project.title}" marked as completed!`);
  } else if (action === 1) {
    const newDesc = sanitize(readlineSync.question('Updated description: '));
    if (newDesc.length >= 10) {
      project.description = newDesc;
      success('Description updated.');
    } else {
      warn('Too short. No changes saved.');
    }
  } else if (action === 2) {
    const moreTags = sanitize(readlineSync.question('More tags (comma-separated): '));
    const newTags = moreTags.split(',').map((t) => t.trim()).filter((t) => t.length > 1);
    project.tags = [...new Set([...project.tags, ...newTags])].slice(0, 10);
    success('Tags updated.');
  } else {
    return user;
  }

  // update project in user's list
  const idx = user.projects.findIndex((p) => p.id === project.id);
  if (idx >= 0) user.projects[idx] = project;

  user = syncProfileStatus(user);
  return user;
}

// ─── List all projects ────────────────────────────────────────────────────────

export function listProjects(user: UserProfile): void {
  header(`${user.firstName}'s Projects`);

  if (user.projects.length === 0) {
    agentSay('No projects yet. Share your first piece of work!');
    return;
  }

  const completed = user.projects.filter((p) => p.status === 'completed');
  const ongoing = user.projects.filter((p) => p.status === 'ongoing');

  if (completed.length > 0) {
    info(`Completed (${completed.length}):`);
    completed.forEach((p) => {
      console.log(`  ◆ ${p.title} — ${p.location}`);
      muted(`    ${p.description.slice(0, 100)}`);
      muted(`    Tags: ${p.tags.join(', ')}`);
      blank();
    });
  }

  if (ongoing.length > 0) {
    info(`Ongoing (${ongoing.length}):`);
    ongoing.forEach((p) => {
      console.log(`  ◈ ${p.title} — ${p.location}`);
      muted(`    ${p.description.slice(0, 100)}`);
      blank();
    });
  }
}

// ─── Activity summary ─────────────────────────────────────────────────────────

export function logDailyActivity(user: UserProfile): void {
  user.lastActiveAt = new Date().toISOString();
  saveUser(user);
}

// ─── Invite friends ───────────────────────────────────────────────────────────

export function runInvite(user: UserProfile): void {
  header('Invite Friends to DotX');
  agentSay(COPY.inviteTip);

  blank();
  divider();
  console.log(`  Your invite code:  \x1b[1;33m${user.id.split('-')[0].toUpperCase()}\x1b[0m`);
  console.log(`  Share link:        dotx.africa/join?ref=${user.id.split('-')[0]}`);
  divider();

  info('Earnings when your friends join:');
  muted('  • They create an account        → you earn 15 coins');
  muted('  • They stay active for 7 days   → you earn 25 coins');
  muted('  • They invite their own friends → you earn 10 more coins');

  blank();
  info(`Friends you\'ve invited so far: ${user.invitedUsers.length}`);
}
