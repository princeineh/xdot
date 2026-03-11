/**
 * Returns the personalised daily greeting shown at home screen.
 */
export declare function dailyGreeting(firstName: string): string;
/**
 * Home screen options presented after greeting.
 */
export declare const HOME_OPTIONS: readonly [{
    readonly key: "1";
    readonly label: "Share something new";
}, {
    readonly key: "2";
    readonly label: "Continue an ongoing project";
}, {
    readonly key: "3";
    readonly label: "Say Hi to someone";
}, {
    readonly key: "4";
    readonly label: "Discover people in Africa";
}, {
    readonly key: "5";
    readonly label: "View my profile & stat sheet";
}, {
    readonly key: "6";
    readonly label: "Check my inbox";
}, {
    readonly key: "7";
    readonly label: "My coins & tokens";
}, {
    readonly key: "8";
    readonly label: "Invite a friend";
}, {
    readonly key: "0";
    readonly label: "Exit";
}];
/**
 * Encouraging micro-copy used throughout the agent.
 */
export declare const COPY: {
    profileIncomplete: string;
    profileLive: string;
    tokenEmpty: string;
    firstHiTip: string;
    inviteTip: string;
    discoveryTip: string;
    projectTip: string;
    coinEarned: (amount: number, reason: string) => string;
    tokenEarned: (amount: number, reason: string) => string;
};
export declare const TAGLINES: string[];
export declare const SKILL_CATEGORIES: readonly ["Fashion & Textiles", "Agriculture & Farming", "Technology & Digital", "Food & Beverage", "Health & Wellness", "Arts & Creative", "Music & Entertainment", "Trades & Repairs", "Education & Training", "Construction & Architecture", "Transport & Logistics", "Beauty & Grooming", "Business & Finance", "Sports & Fitness", "Media & Communications", "Other"];
export declare const AFRICAN_COUNTRIES: readonly ["Nigeria", "Kenya", "Ghana", "South Africa", "Ethiopia", "Tanzania", "Uganda", "Senegal", "Ivory Coast", "Cameroon", "Rwanda", "Zambia", "Zimbabwe", "Mozambique", "Angola", "Democratic Republic of Congo", "Sudan", "Egypt", "Morocco", "Tunisia", "Algeria", "Mali", "Malawi", "Botswana", "Namibia", "Somalia", "Eritrea", "Liberia", "Sierra Leone", "Togo", "Benin", "Burkina Faso", "Niger", "Chad", "Gambia", "Guinea", "Guinea-Bissau", "Equatorial Guinea", "Gabon", "Congo", "Central African Republic", "South Sudan", "Djibouti", "Comoros", "Madagascar", "Mauritius", "Seychelles", "Cape Verde", "Sao Tome and Principe", "Lesotho", "Eswatini", "Other"];
//# sourceMappingURL=prompts.d.ts.map