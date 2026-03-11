import { UserProfile } from '../data/types';
/**
 * Full interactive onboarding flow for a brand-new user.
 * Returns the created and saved UserProfile.
 */
export declare function runOnboarding(inviteCode?: string): UserProfile;
/**
 * Resume session for a returning user (by email).
 */
export declare function loginUser(): UserProfile | null;
//# sourceMappingURL=onboarding.d.ts.map