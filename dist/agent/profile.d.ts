import { UserProfile } from '../data/types';
export declare function computeProfileScore(user: UserProfile): number;
export declare function getIncompleteFields(user: UserProfile): string[];
export declare function syncProfileStatus(user: UserProfile): UserProfile;
export declare function showProfileCard(user: UserProfile): void;
export declare function showStatSheet(user: UserProfile): void;
export declare function addRecommendation(user: UserProfile, fromName: string, fromRole: string, body: string, fromUserId?: string): UserProfile;
export declare function addCertification(user: UserProfile, title: string, issuedBy: string, year: number): UserProfile;
export declare function checkLiveStatus(user: UserProfile): void;
//# sourceMappingURL=profile.d.ts.map