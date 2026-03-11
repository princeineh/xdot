import { UserProfile, Introduction } from './types';
export declare function getAllUsers(): UserProfile[];
export declare function getUserById(id: string): UserProfile | null;
export declare function getUserByEmail(email: string): UserProfile | null;
export declare function saveUser(user: UserProfile): void;
export declare function deleteUser(id: string): void;
export declare function getAllIntroductions(): Introduction[];
export declare function saveIntroduction(intro: Introduction): void;
export declare function getIntroductionById(id: string): Introduction | null;
export declare function getLiveUsers(): UserProfile[];
//# sourceMappingURL=store.d.ts.map