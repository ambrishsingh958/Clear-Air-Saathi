export type PageId =
  | 'feed'
  | 'explore'
  | 'news'
  | 'my-feed'
  | 'stories'
  | 'community'
  | 'assistant'
  | 'challenges'
  | 'notifications'
  | 'messages'
  | 'social-profile'
  | 'profile'
  | 'dashboard'
  | 'daily-plan'
  | 'indoor'
  | 'travel'
  | 'impact'
  | 'reports'
  | 'alerts'
  | 'learn'
  | 'moderation';

export interface SocialUser {
  id: string;
  username: string;
  displayName: string;
  avatar: string;
  bio: string;
  city: string;
  followers: string[];
  following: string[];
  points: number;
  badges: string[];
  blockedUsers: string[];
  mutedUsers: string[];
  role: 'member' | 'moderator';
}

export interface SocialComment {
  id: string;
  authorId: string;
  authorName: string;
  authorUsername: string;
  authorAvatar: string;
  text: string;
  createdAt: string;
  replies: {
    id: string;
    authorId: string;
    authorName: string;
    authorUsername: string;
    text: string;
    createdAt: string;
  }[];
}

export interface SocialPost {
  id: string;
  authorId: string;
  author: {
    id: string;
    username: string;
    displayName: string;
    avatar: string;
    city: string;
  };
  category: string;
  content: string;
  imageUrl?: string;
  city: string;
  locality?: string;
  shareLocation: boolean;
  attachedAqi?: { aqi: number | null; category: string; isDemo?: boolean } | null;
  hashtags: string[];
  likes: string[];
  bookmarks: string[];
  shares: number;
  comments: SocialComment[];
  createdAt: string;
}

export interface StoryItem {
  id: string;
  authorId: string;
  authorName: string;
  authorUsername: string;
  authorAvatar: string;
  type: 'photo' | 'video' | 'text' | 'alert' | 'green-activity';
  mediaUrl: string;
  text: string;
  bgGradient: string;
  city: string;
  visibility: 'public' | 'followers';
  reactions: { userId: string; emoji: string }[];
  replies: { id: string; userId: string; text: string; createdAt: string }[];
  createdAt: string;
  expiresAt: string;
}

export interface NewsArticle {
  id: string;
  title: string;
  summary: string;
  source: string;
  publishedAt: string;
  location: string;
  category: string;
  section: string;
  imageUrl: string;
  url: string;
  isSample: boolean;
}

export interface SocialNotification {
  id: string;
  userId: string;
  type: string;
  text: string;
  read: boolean;
  createdAt: string;
}

export type LifestyleType =
  | 'Student'
  | 'Working Professional'
  | 'Homemaker'
  | 'Senior Citizen'
  | 'Outdoor Worker';

export interface UserProfile {
  name: string;
  city: string;
  area: string;
  lifestyle: LifestyleType;
  familySize: number;
  hasVulnerableMembers: boolean;
  outdoorDuration: string;
  preferredTransport: string;
  sustainabilityGoals: string[];
  onboardingCompleted: boolean;
  notifications: {
    severeAqi: boolean;
    highPm25: boolean;
    ventilationWindow: boolean;
    dailyRoutineReminder: boolean;
  };
}

export interface AqiData {
  location: {
    city: string;
    area: string;
    matchedStation: string;
  };
  standard: string;
  aqi: number | null;
  category: string;
  color: string;
  impact: string;
  precaution: string;
  pollutants: {
    pm25: number | null;
    pm10: number | null;
    no2: number | null;
    so2: number | null;
    co: number | null;
    o3: number | null;
  };
  weather: {
    temperature: number | null;
    humidity: number | null;
    windSpeed: number | null;
  };
  hourlyTrend: { time: string; aqi: number; pm25: number }[];
  historicalTrend: { day: string; aqi: number; pm25: number }[];
  lastUpdated: string;
  isDemo: boolean;
  source: string;
  notice: string | null;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  isDemo?: boolean;
}

export interface RoutineItem {
  id: string;
  period: 'Morning' | 'Afternoon' | 'Evening' | 'Night';
  title: string;
  action: string;
  why: string;
  duration: string;
  completed: boolean;
}

export interface TravelOption {
  id: string;
  mode: string;
  travelTimeMin: number;
  estimatedCostInr: number;
  estimatedCo2Kg: number;
  co2SavedVsSoloCarKg: number;
  convenience: string;
  practicalNote: string;
}

export interface TravelComparisonResult {
  origin: string;
  destination: string;
  distanceKm: number;
  isEstimatedDistance: boolean;
  distanceSource: string;
  baselineSoloCarCo2Kg: number;
  disclaimer: string;
  options: TravelOption[];
}

export interface ImpactLog {
  co2SavedKg: number;
  privateTripsAvoided: number;
  publicTransportTrips: number;
  sustainableActivitiesCompleted: number;
  weeklyProgress: { week: string; co2SavedKg: number; tripsAvoided: number }[];
  monthlyProgress: { month: string; co2SavedKg: number; activities: number }[];
}

export interface SmartAlert {
  id: string;
  type:
    | 'Severe AQI Alert'
    | 'High PM2.5 Alert'
    | 'Outdoor Activity Caution'
    | 'Indoor Air Quality Reminder'
    | 'Improved Ventilation Opportunity';
  severity: 'Critical' | 'High' | 'Moderate' | 'Info';
  readings: string;
  explanation: string;
  recommendedAction: string;
  timestamp: string;
}
