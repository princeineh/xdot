"use strict";
// ─────────────────────────────────────────────────────────────────────────────
// DotX — Profile Module
// Handles: profile completion scoring, stat sheet generation, live status
// ─────────────────────────────────────────────────────────────────────────────
Object.defineProperty(exports, "__esModule", { value: true });
exports.computeProfileScore = computeProfileScore;
exports.getIncompleteFields = getIncompleteFields;
exports.syncProfileStatus = syncProfileStatus;
exports.showProfileCard = showProfileCard;
exports.showStatSheet = showStatSheet;
exports.addRecommendation = addRecommendation;
exports.addCertification = addCertification;
exports.checkLiveStatus = checkLiveStatus;
const store_1 = require("../data/store");
const formatter_1 = require("../utils/formatter");
const COMPLETION_WEIGHTS = [
    { field: 'firstName', points: 5, label: 'First name' },
    { field: 'lastName', points: 5, label: 'Last name' },
    { field: 'profilePhotoUrl', points: 10, label: 'Profile photo' },
    { field: 'tagline', points: 10, label: 'What you do' },
    { field: 'city', points: 5, label: 'City' },
    { field: 'country', points: 5, label: 'Country' },
    { field: 'primaryCategory', points: 10, label: 'Skill category' },
    { field: 'skills', points: 10, label: 'Skills list' },
    { field: 'yearsOfExperience', points: 5, label: 'Years of experience' },
    { field: 'interests', points: 5, label: 'Interests' },
    { field: 'phone', points: 5, label: 'Phone number' },
    { field: 'projects', points: 15, label: 'At least one project' },
    { field: 'certifications', points: 5, label: 'Certifications' },
];
function computeProfileScore(user) {
    let score = 0;
    for (const item of COMPLETION_WEIGHTS) {
        const val = user[item.field];
        if (val === undefined || val === null || val === '')
            continue;
        if (typeof val === 'string' && val.trim() === '')
            continue;
        if (Array.isArray(val) && val.length === 0)
            continue;
        if (typeof val === 'number' && item.field === 'yearsOfExperience' && val < 0)
            continue;
        score += item.points;
    }
    return Math.min(score, 100);
}
function getIncompleteFields(user) {
    const missing = [];
    for (const item of COMPLETION_WEIGHTS) {
        const val = user[item.field];
        if (val === undefined || val === null || val === '') {
            missing.push(item.label);
            continue;
        }
        if (typeof val === 'string' && val.trim() === '') {
            missing.push(item.label);
            continue;
        }
        if (Array.isArray(val) && val.length === 0) {
            missing.push(item.label);
        }
    }
    return missing;
}
function syncProfileStatus(user) {
    user.profileCompletionScore = computeProfileScore(user);
    user.isLive = user.profileCompletionScore >= 60;
    user.lastActiveAt = new Date().toISOString();
    (0, store_1.saveUser)(user);
    return user;
}
function showProfileCard(user) {
    (0, formatter_1.renderProfileCard)(user);
}
function showStatSheet(user) {
    (0, formatter_1.renderStatSheet)(user);
}
function addRecommendation(user, fromName, fromRole, body, fromUserId = 'manual') {
    const rec = {
        id: `rec_${Date.now()}`,
        fromUserId,
        fromName,
        fromRole,
        body,
        createdAt: new Date().toISOString(),
    };
    user.recommendations.push(rec);
    return syncProfileStatus(user);
}
function addCertification(user, title, issuedBy, year) {
    const cert = {
        id: `cert_${Date.now()}`,
        title,
        issuedBy,
        year,
        verified: false,
    };
    user.certifications.push(cert);
    return syncProfileStatus(user);
}
function checkLiveStatus(user) {
    if (user.isLive) {
        (0, formatter_1.success)(`Your profile is LIVE (score: ${user.profileCompletionScore}%). Africa can find you.`);
    }
    else {
        (0, formatter_1.warn)(`Profile score: ${user.profileCompletionScore}%. Minimum 60% required to go live.`);
        const missing = getIncompleteFields(user);
        if (missing.length > 0) {
            (0, formatter_1.agentSay)(`To go live, complete these fields:\n${missing.map((f) => `  • ${f}`).join('\n')}`);
        }
    }
}
//# sourceMappingURL=profile.js.map