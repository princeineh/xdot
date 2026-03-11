import { UserProfile, DiscoveryFilters } from '../data/types';
export declare function filterUsers(filters: DiscoveryFilters): UserProfile[];
export declare function getTrending(limit?: number): UserProfile[];
export declare function getNewest(limit?: number): UserProfile[];
export declare function runDiscovery(viewer: UserProfile): void;
//# sourceMappingURL=discovery.d.ts.map