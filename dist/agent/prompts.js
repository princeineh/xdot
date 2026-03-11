"use strict";
// ─────────────────────────────────────────────────────────────────────────────
// DotX — Daily Prompts & Agent Voice
// ─────────────────────────────────────────────────────────────────────────────
Object.defineProperty(exports, "__esModule", { value: true });
exports.AFRICAN_COUNTRIES = exports.SKILL_CATEGORIES = exports.TAGLINES = exports.COPY = exports.HOME_OPTIONS = void 0;
exports.dailyGreeting = dailyGreeting;
/**
 * Returns the personalised daily greeting shown at home screen.
 */
function dailyGreeting(firstName) {
    return `Hello ${firstName}.\nWhat are we creating today?`;
}
/**
 * Home screen options presented after greeting.
 */
exports.HOME_OPTIONS = [
    { key: '1', label: 'Share something new' },
    { key: '2', label: 'Continue an ongoing project' },
    { key: '3', label: 'Say Hi to someone' },
    { key: '4', label: 'Discover people in Africa' },
    { key: '5', label: 'View my profile & stat sheet' },
    { key: '6', label: 'Check my inbox' },
    { key: '7', label: 'My coins & tokens' },
    { key: '8', label: 'Invite a friend' },
    { key: '0', label: 'Exit' },
];
/**
 * Encouraging micro-copy used throughout the agent.
 */
exports.COPY = {
    profileIncomplete: 'Your profile is not live yet. Let\'s finish setting it up first.',
    profileLive: 'Your profile is live. Africa can find you now.',
    tokenEmpty: 'You\'ve used all your introductions for today.\nCome back tomorrow, earn more tokens, or buy extras.',
    firstHiTip: 'Keep it short and human. Tell them your name and what you do.\nNo links. Max 160 characters.',
    inviteTip: 'Every friend you invite who joins earns you coins.\nEvery active friend earns you more.',
    discoveryTip: 'Use filters to find exactly who you\'re looking for.\nEveryone on this list is live and ready to connect.',
    projectTip: 'A project is proof of your work.\nAdd a title, a short description, and your city.',
    coinEarned: (amount, reason) => `You just earned ${amount} coin${amount !== 1 ? 's' : ''}. (${reason})`,
    tokenEarned: (amount, reason) => `You earned ${amount} token${amount !== 1 ? 's' : ''}. (${reason})`,
};
exports.TAGLINES = [
    'Africa, introduce yourself.',
    'Where Africa meets Africa.',
    'Show us what you create.',
    'Say hi to Africa.',
];
exports.SKILL_CATEGORIES = [
    'Fashion & Textiles',
    'Agriculture & Farming',
    'Technology & Digital',
    'Food & Beverage',
    'Health & Wellness',
    'Arts & Creative',
    'Music & Entertainment',
    'Trades & Repairs',
    'Education & Training',
    'Construction & Architecture',
    'Transport & Logistics',
    'Beauty & Grooming',
    'Business & Finance',
    'Sports & Fitness',
    'Media & Communications',
    'Other',
];
exports.AFRICAN_COUNTRIES = [
    'Nigeria', 'Kenya', 'Ghana', 'South Africa', 'Ethiopia', 'Tanzania',
    'Uganda', 'Senegal', 'Ivory Coast', 'Cameroon', 'Rwanda', 'Zambia',
    'Zimbabwe', 'Mozambique', 'Angola', 'Democratic Republic of Congo',
    'Sudan', 'Egypt', 'Morocco', 'Tunisia', 'Algeria', 'Mali', 'Malawi',
    'Botswana', 'Namibia', 'Somalia', 'Eritrea', 'Liberia', 'Sierra Leone',
    'Togo', 'Benin', 'Burkina Faso', 'Niger', 'Chad', 'Gambia',
    'Guinea', 'Guinea-Bissau', 'Equatorial Guinea', 'Gabon', 'Congo',
    'Central African Republic', 'South Sudan', 'Djibouti', 'Comoros',
    'Madagascar', 'Mauritius', 'Seychelles', 'Cape Verde', 'Sao Tome and Principe',
    'Lesotho', 'Eswatini', 'Other',
];
//# sourceMappingURL=prompts.js.map