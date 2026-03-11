// ─────────────────────────────────────────────────────────────────────────────
// DotX / iFarm Africa — Core Types
// ─────────────────────────────────────────────────────────────────────────────

export type SkillCategory =
  | 'Fashion & Textiles'
  | 'Agriculture & Farming'
  | 'Technology & Digital'
  | 'Food & Beverage'
  | 'Health & Wellness'
  | 'Arts & Creative'
  | 'Music & Entertainment'
  | 'Trades & Repairs'
  | 'Education & Training'
  | 'Construction & Architecture'
  | 'Transport & Logistics'
  | 'Beauty & Grooming'
  | 'Business & Finance'
  | 'Sports & Fitness'
  | 'Media & Communications'
  | 'Other';

export type VerificationBadge =
  | 'identity_verified'
  | 'skill_verified'
  | 'business_verified'
  | 'certification_verified'
  | 'community_endorsed';

export type ProjectStatus = 'completed' | 'ongoing';

export interface Project {
  id: string;
  title: string;
  description: string;
  category: SkillCategory;
  status: ProjectStatus;
  tags: string[];
  location: string;
  collaborators: string[];   // user IDs
  startedAt: string;         // ISO date string
  completedAt?: string;
  endorsements: number;
  coverImageUrl?: string;
}

export interface Recommendation {
  id: string;
  fromUserId: string;
  fromName: string;
  fromRole: string;
  body: string;
  createdAt: string;
}

export interface Certification {
  id: string;
  title: string;
  issuedBy: string;
  year: number;
  verified: boolean;
}

export interface Introduction {
  id: string;
  fromUserId: string;
  toUserId: string;
  message: string;            // max 160 chars
  senderRole: string;
  status: 'pending' | 'accepted' | 'ignored';
  createdAt: string;
}

export interface DailyTokenState {
  date: string;               // YYYY-MM-DD
  remaining: number;
  limit: number;
}

export interface CoinLedgerEntry {
  id: string;
  amount: number;
  reason: string;
  createdAt: string;
}

export interface UserProfile {
  id: string;
  firstName: string;
  lastName: string;
  displayName: string;
  tagline: string;            // "I make shoes" — one line
  email: string;
  phone?: string;
  country: string;
  city: string;
  primaryCategory: SkillCategory;
  skills: string[];
  yearsOfExperience: number;
  certifications: Certification[];
  awards: string[];
  recommendations: Recommendation[];
  projects: Project[];
  interests: string[];
  availabilityStatus: 'available' | 'busy' | 'open_to_work';
  contactPreference: 'email' | 'phone' | 'platform_only';
  profilePhotoUrl?: string;
  badges: VerificationBadge[];
  coins: number;
  coinLedger: CoinLedgerEntry[];
  dailyTokenState: DailyTokenState;
  introductionsSent: Introduction[];
  introductionsReceived: Introduction[];
  invitedByUserId?: string;
  invitedUsers: string[];     // user IDs of people they invited
  isLive: boolean;
  joinedAt: string;
  lastActiveAt: string;
  profileCompletionScore: number;
}

export type SessionState =
  | 'WELCOME'
  | 'ONBOARDING_NAME'
  | 'ONBOARDING_LOCATION'
  | 'ONBOARDING_CATEGORY'
  | 'ONBOARDING_SKILLS'
  | 'ONBOARDING_EXPERIENCE'
  | 'ONBOARDING_TAGLINE'
  | 'ONBOARDING_INTERESTS'
  | 'ONBOARDING_CONTACT'
  | 'ONBOARDING_COMPLETE'
  | 'HOME'
  | 'SHARE_PROJECT'
  | 'VIEW_PROFILE'
  | 'DISCOVERY'
  | 'SAY_HI'
  | 'INBOX'
  | 'COINS_WALLET'
  | 'INVITE'
  | 'SETTINGS';

export interface AgentSession {
  currentUser: UserProfile | null;
  state: SessionState;
  tempData: Record<string, string | number | string[]>;
}

export interface DiscoveryFilters {
  country?: string;
  city?: string;
  category?: SkillCategory;
  minYearsExperience?: number;
  availableOnly?: boolean;
  verifiedOnly?: boolean;
}
