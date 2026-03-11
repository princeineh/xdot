import { UserProfile } from '../data/types';
export declare function awardCoins(user: UserProfile, amount: number, reason: string): UserProfile;
export declare function awardTokens(user: UserProfile, amount: number, reason: string): UserProfile;
/**
 * Call this when a new user signs up via invite code.
 * Awards coins to the referrer.
 */
export declare function processReferralSignup(newUser: UserProfile): void;
/**
 * Call this when an invited user completes 7 days of activity.
 * Awards further coins to the referrer.
 */
export declare function processReferralActive(referrerId: string, inviteeName: string): void;
export declare function rewardProjectAdded(user: UserProfile): UserProfile;
export declare function rewardRecommendationReceived(user: UserProfile): UserProfile;
export declare function rewardDailyLogin(user: UserProfile): UserProfile;
export declare function rewardProfileLive(user: UserProfile): UserProfile;
export declare function spendCoins(user: UserProfile, amount: number, reason: string): {
    user: UserProfile;
    success: boolean;
};
export declare function buyTokensWithCoins(user: UserProfile): UserProfile;
export declare function runWallet(user: UserProfile): UserProfile;
//# sourceMappingURL=coins.d.ts.map