"use strict";
// ─────────────────────────────────────────────────────────────────────────────
// DotX — Activity Tracker & Project Manager
// Handles: adding projects, tracking activity, daily encouragement prompt
// ─────────────────────────────────────────────────────────────────────────────
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.runAddProject = runAddProject;
exports.runUpdateProject = runUpdateProject;
exports.listProjects = listProjects;
exports.logDailyActivity = logDailyActivity;
exports.runInvite = runInvite;
const readline_sync_1 = __importDefault(require("readline-sync"));
const uuid_1 = require("uuid");
const store_1 = require("../data/store");
const profile_1 = require("./profile");
const coins_1 = require("./coins");
const formatter_1 = require("../utils/formatter");
const validator_1 = require("../utils/validator");
const prompts_1 = require("./prompts");
// ─── Add a project ────────────────────────────────────────────────────────────
function runAddProject(user) {
    (0, formatter_1.header)('Share Your Work');
    (0, formatter_1.agentSay)(prompts_1.COPY.projectTip);
    (0, formatter_1.blank)();
    const title = (0, validator_1.sanitize)(readline_sync_1.default.question('Project title: '));
    if (!title || title.length < 3) {
        (0, formatter_1.warn)('Project title is too short.');
        return user;
    }
    const description = (0, validator_1.sanitize)(readline_sync_1.default.question('What did you make / do? (1–2 sentences): '));
    if (!description || description.length < 10) {
        (0, formatter_1.warn)('Tell us a bit more about the project.');
        return user;
    }
    const catIdx = readline_sync_1.default.keyInSelect([...prompts_1.SKILL_CATEGORIES], 'Category:', { cancel: false });
    const category = prompts_1.SKILL_CATEGORIES[catIdx];
    const statusChoice = readline_sync_1.default.keyInSelect(['Completed', 'Ongoing'], 'Project status:', { cancel: false });
    const status = statusChoice === 0 ? 'completed' : 'ongoing';
    const tagsInput = (0, validator_1.sanitize)(readline_sync_1.default.question('Tags (comma-separated, e.g. leather, custom, local): '));
    const tags = tagsInput.split(',').map((t) => t.trim()).filter((t) => t.length > 1).slice(0, 8);
    const location = (0, validator_1.sanitize)(readline_sync_1.default.question(`City/location of this project [${user.city}]: `)) || user.city;
    const project = {
        id: (0, uuid_1.v4)(),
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
    user = (0, profile_1.syncProfileStatus)(user);
    user = (0, coins_1.rewardProjectAdded)(user);
    (0, formatter_1.blank)();
    (0, formatter_1.success)(`Project "${title}" added!`);
    (0, formatter_1.agentSay)(prompts_1.COPY.coinEarned(5, 'project added'));
    return user;
}
// ─── Continue / update an ongoing project ─────────────────────────────────────
function runUpdateProject(user) {
    const ongoing = user.projects.filter((p) => p.status === 'ongoing');
    if (ongoing.length === 0) {
        (0, formatter_1.agentSay)('You have no ongoing projects. Would you like to add one?');
        const yes = readline_sync_1.default.keyInYNStrict('Add new project?');
        if (yes)
            return runAddProject(user);
        return user;
    }
    (0, formatter_1.header)('Continue a Project');
    ongoing.forEach((p, idx) => {
        console.log(`  [${idx + 1}] ${p.title}`);
        (0, formatter_1.muted)(`       ${p.description.slice(0, 80)}`);
        (0, formatter_1.muted)(`       Tags: ${p.tags.join(', ')} — Location: ${p.location}`);
    });
    (0, formatter_1.blank)();
    const choice = readline_sync_1.default.questionInt(`Select a project to update (1–${ongoing.length}): `);
    if (choice < 1 || choice > ongoing.length) {
        (0, formatter_1.warn)('Invalid selection.');
        return user;
    }
    const project = ongoing[choice - 1];
    (0, formatter_1.blank)();
    const action = readline_sync_1.default.keyInSelect(['Mark as completed', 'Update description', 'Add tags', 'Back'], 'What do you want to do?', { cancel: false });
    if (action === 0) {
        project.status = 'completed';
        project.completedAt = new Date().toISOString();
        (0, formatter_1.success)(`"${project.title}" marked as completed!`);
    }
    else if (action === 1) {
        const newDesc = (0, validator_1.sanitize)(readline_sync_1.default.question('Updated description: '));
        if (newDesc.length >= 10) {
            project.description = newDesc;
            (0, formatter_1.success)('Description updated.');
        }
        else {
            (0, formatter_1.warn)('Too short. No changes saved.');
        }
    }
    else if (action === 2) {
        const moreTags = (0, validator_1.sanitize)(readline_sync_1.default.question('More tags (comma-separated): '));
        const newTags = moreTags.split(',').map((t) => t.trim()).filter((t) => t.length > 1);
        project.tags = [...new Set([...project.tags, ...newTags])].slice(0, 10);
        (0, formatter_1.success)('Tags updated.');
    }
    else {
        return user;
    }
    // update project in user's list
    const idx = user.projects.findIndex((p) => p.id === project.id);
    if (idx >= 0)
        user.projects[idx] = project;
    user = (0, profile_1.syncProfileStatus)(user);
    return user;
}
// ─── List all projects ────────────────────────────────────────────────────────
function listProjects(user) {
    (0, formatter_1.header)(`${user.firstName}'s Projects`);
    if (user.projects.length === 0) {
        (0, formatter_1.agentSay)('No projects yet. Share your first piece of work!');
        return;
    }
    const completed = user.projects.filter((p) => p.status === 'completed');
    const ongoing = user.projects.filter((p) => p.status === 'ongoing');
    if (completed.length > 0) {
        (0, formatter_1.info)(`Completed (${completed.length}):`);
        completed.forEach((p) => {
            console.log(`  ◆ ${p.title} — ${p.location}`);
            (0, formatter_1.muted)(`    ${p.description.slice(0, 100)}`);
            (0, formatter_1.muted)(`    Tags: ${p.tags.join(', ')}`);
            (0, formatter_1.blank)();
        });
    }
    if (ongoing.length > 0) {
        (0, formatter_1.info)(`Ongoing (${ongoing.length}):`);
        ongoing.forEach((p) => {
            console.log(`  ◈ ${p.title} — ${p.location}`);
            (0, formatter_1.muted)(`    ${p.description.slice(0, 100)}`);
            (0, formatter_1.blank)();
        });
    }
}
// ─── Activity summary ─────────────────────────────────────────────────────────
function logDailyActivity(user) {
    user.lastActiveAt = new Date().toISOString();
    (0, store_1.saveUser)(user);
}
// ─── Invite friends ───────────────────────────────────────────────────────────
function runInvite(user) {
    (0, formatter_1.header)('Invite Friends to DotX');
    (0, formatter_1.agentSay)(prompts_1.COPY.inviteTip);
    (0, formatter_1.blank)();
    (0, formatter_1.divider)();
    console.log(`  Your invite code:  \x1b[1;33m${user.id.split('-')[0].toUpperCase()}\x1b[0m`);
    console.log(`  Share link:        dotx.africa/join?ref=${user.id.split('-')[0]}`);
    (0, formatter_1.divider)();
    (0, formatter_1.info)('Earnings when your friends join:');
    (0, formatter_1.muted)('  • They create an account        → you earn 15 coins');
    (0, formatter_1.muted)('  • They stay active for 7 days   → you earn 25 coins');
    (0, formatter_1.muted)('  • They invite their own friends → you earn 10 more coins');
    (0, formatter_1.blank)();
    (0, formatter_1.info)(`Friends you\'ve invited so far: ${user.invitedUsers.length}`);
}
//# sourceMappingURL=tracker.js.map