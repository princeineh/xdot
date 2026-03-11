import { UserProfile } from '../data/types';
export declare function refreshTokensIfNewDay(user: UserProfile): UserProfile;
export declare function hasTokens(user: UserProfile): boolean;
export declare function consumeToken(user: UserProfile): UserProfile;
export declare function showTokenStatus(user: UserProfile): void;
export declare function runSayHi(sender: UserProfile): UserProfile;
export declare function runInbox(user: UserProfile): UserProfile;
//# sourceMappingURL=sayhi.d.ts.map