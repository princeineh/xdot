import { UserProfile } from '../data/types';
export declare function header(text: string): void;
export declare function subheader(text: string): void;
export declare function info(text: string): void;
export declare function muted(text: string): void;
export declare function success(text: string): void;
export declare function warn(text: string): void;
export declare function error(text: string): void;
export declare function agentSay(text: string): void;
export declare function prompt(label: string): string;
export declare function tag(text: string): string;
export declare function badge(text: string): string;
export declare function tokenBar(remaining: number, total: number): void;
export declare function divider(): void;
export declare function blank(): void;
export declare function renderProfileCard(user: UserProfile): void;
export declare function renderStatSheet(user: UserProfile): void;
//# sourceMappingURL=formatter.d.ts.map