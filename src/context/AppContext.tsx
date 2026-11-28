import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  AqiData,
  ChatMessage,
  ImpactLog,
  NewsArticle,
  PageId,
  RoutineItem,
  SmartAlert,
  SocialNotification,
  SocialUser,
  UserProfile,
} from '../types';
import { deriveAlertsFromReadings } from '../utils/cpcb';

interface AppContextValue {
  activePage: PageId;
  setActivePage: (page: PageId) => void;
  darkMode: boolean;
  toggleDarkMode: () => void;
  profile: UserProfile;
  updateProfile: (updates: Partial<UserProfile>) => void;
  showOnboarding: boolean;
  setShowOnboarding: (open: boolean) => void;
  aqiData: AqiData | null;
  aqiLoading: boolean;
  aqiError: string | null;
  refreshAqi: (city?: string, area?: string, lat?: number, lon?: number) => Promise<void>;
  chatMessages: ChatMessage[];
  addChatMessage: (msg: ChatMessage) => void;
  clearChat: () => void;
  routine: RoutineItem[];
  setRoutine: React.Dispatch<React.SetStateAction<RoutineItem[]>>;
  toggleRoutineItem: (id: string) => void;
  indoorChecklist: Record<string, boolean>;
  toggleIndoorChecklist: (id: string) => void;
  impact: ImpactLog;
  logGreenTrip: (co2SavedKg: number, isPublicTransport: boolean) => void;
  joinedChallenges: string[];
  toggleChallenge: (id: string) => void;
  alerts: SmartAlert[];
  integrations: { geminiConfigured: boolean; aqiLiveConfigured: boolean; googleMapsConfigured: boolean };
  socialUsers: SocialUser[];
  currentUser: SocialUser | null;
  refreshSocialUsers: () => Promise<void>;
  toggleFollowUser: (targetId: string) => Promise<void>;
  socialNotifications: SocialNotification[];
  refreshNotifications: () => Promise<void>;
  newsHeadlines: NewsArticle[];
  exploreQuery: string;
  setExploreQuery: (q: string) => void;
  viewedProfileId: string;
  openUserProfile: (userId: string) => void;
}

const DEFAULT_PROFILE: UserProfile = {
  name: '',
  city: 'Delhi',
  area: 'Anand Vihar',
  lifestyle: 'Working Professional',
  familySize: 4,
  hasVulnerableMembers: true,
  outdoorDuration: '30–60 mins',
  preferredTransport: 'Metro / Public Transit',
  sustainabilityGoals: ['Reduce pollution exposure', 'Switch to public transport', 'Cleaner indoor air'],
  onboardingCompleted: false,
  notifications: {
    severeAqi: true,
    highPm25: true,
    ventilationWindow: true,
    dailyRoutineReminder: true,
  },
};

const DEFAULT_ROUTINE: RoutineItem[] = [
  {
    id: 'm1',
    period: 'Morning',
    title: 'Check CPCB AQI & Indoor Mobility',
    action: 'Review morning AQI before stepping out. Choose 20 mins of indoor stretching over outdoor jogging when AQI > 200.',
    why: 'Winter morning temperature inversions trap PM2.5 near ground level between 5:00 AM and 9:00 AM.',
    duration: '20 mins',
    completed: false,
  },
  {
    id: 'a1',
    period: 'Afternoon',
    title: 'Green Commute & Midday Air Check',
    action: 'Use Metro or electric bus for errands. Briefly ventilate rooms for 15 mins only if midday AQI improves.',
    why: 'Afternoon warmth improves vertical air mixing, making it the lowest-smog window of the day.',
    duration: '30 mins',
    completed: false,
  },
  {
    id: 'e1',
    period: 'Evening',
    title: 'Seal Windows & Kitchen Exhaust',
    action: 'Close exterior windows by 6:00 PM, run kitchen exhaust while cooking, and damp-wipe dusty surfaces.',
    why: 'Evening traffic peaks combine with cooling air to create sharp particulate spikes after sunset.',
    duration: '20 mins',
    completed: false,
  },
  {
    id: 'n1',
    period: 'Night',
    title: 'HEPA Sleep Mode & Smoke-Free Room',
    action: 'Run HEPA filtration in the bedroom if available, avoid incense/candles, and keep bedroom doors shut.',
    why: 'Clean overnight air supports restful respiratory recovery for children, elders, and adults.',
    duration: 'Overnight',
    completed: false,
  },
];

const DEFAULT_IMPACT: ImpactLog = {
  co2SavedKg: 18.4,
  privateTripsAvoided: 9,
  publicTransportTrips: 11,
  sustainableActivitiesCompleted: 14,
  weeklyProgress: [
    { week: 'Week 1', co2SavedKg: 3.2, tripsAvoided: 2 },
    { week: 'Week 2', co2SavedKg: 4.8, tripsAvoided: 3 },
    { week: 'Week 3', co2SavedKg: 5.1, tripsAvoided: 2 },
    { week: 'Week 4', co2SavedKg: 5.3, tripsAvoided: 2 },
  ],
  monthlyProgress: [
    { month: 'Aug', co2SavedKg: 9.5, activities: 8 },
    { month: 'Sep', co2SavedKg: 12.2, activities: 10 },
    { month: 'Oct', co2SavedKg: 15.8, activities: 12 },
    { month: 'Nov', co2SavedKg: 18.4, activities: 14 },
  ],
};

const AppContext = createContext<AppContextValue | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activePage, setActivePage] = useState<PageId>('dashboard');
  const [socialUsers, setSocialUsers] = useState<SocialUser[]>([]);
  const [currentUser, setCurrentUser] = useState<SocialUser | null>(null);
  const [socialNotifications, setSocialNotifications] = useState<SocialNotification[]>([]);
  const [newsHeadlines, setNewsHeadlines] = useState<NewsArticle[]>([]);
  const [exploreQuery, setExploreQuery] = useState<string>('');
  const [viewedProfileId, setViewedProfileId] = useState<string>('u-me');
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem('clearair_dark_mode');
    return saved ? JSON.parse(saved) : false;
  });

  const [profile, setProfile] = useState<UserProfile>(() => {
    const saved = localStorage.getItem('clearair_profile');
    return saved ? { ...DEFAULT_PROFILE, ...JSON.parse(saved) } : DEFAULT_PROFILE;
  });

  const [showOnboarding, setShowOnboarding] = useState<boolean>(() => !profile.onboardingCompleted);
  const [aqiData, setAqiData] = useState<AqiData | null>(null);
  const [aqiLoading, setAqiLoading] = useState<boolean>(false);
  const [aqiError, setAqiError] = useState<string | null>(null);

  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(() => {
    const saved = localStorage.getItem('clearair_chat');
    return saved ? JSON.parse(saved) : [];
  });

  const [routine, setRoutine] = useState<RoutineItem[]>(() => {
    const saved = localStorage.getItem('clearair_routine');
    return saved ? JSON.parse(saved) : DEFAULT_ROUTINE;
  });

  const [indoorChecklist, setIndoorChecklist] = useState<Record<string, boolean>>(() => {
    const saved = localStorage.getItem('clearair_indoor');
    return saved
      ? JSON.parse(saved)
      : { 'kitchen-exhaust': true, 'no-smoking': true, 'damp-mop': false };
  });

  const [impact, setImpact] = useState<ImpactLog>(() => {
    const saved = localStorage.getItem('clearair_impact');
    return saved ? JSON.parse(saved) : DEFAULT_IMPACT;
  });

  const [joinedChallenges, setJoinedChallenges] = useState<string[]>(() => {
    const saved = localStorage.getItem('clearair_challenges');
    return saved ? JSON.parse(saved) : ['clean-air-home'];
  });

  const [integrations, setIntegrations] = useState({
    geminiConfigured: false,
    aqiLiveConfigured: false,
    googleMapsConfigured: false,
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    localStorage.setItem('clearair_dark_mode', JSON.stringify(darkMode));
  }, [darkMode]);

  useEffect(() => {
    localStorage.setItem('clearair_profile', JSON.stringify(profile));
  }, [profile]);

  useEffect(() => {
    localStorage.setItem('clearair_chat', JSON.stringify(chatMessages));
  }, [chatMessages]);

  useEffect(() => {
    localStorage.setItem('clearair_routine', JSON.stringify(routine));
  }, [routine]);

  useEffect(() => {
    localStorage.setItem('clearair_indoor', JSON.stringify(indoorChecklist));
  }, [indoorChecklist]);

  useEffect(() => {
    localStorage.setItem('clearair_impact', JSON.stringify(impact));
  }, [impact]);

  useEffect(() => {
    localStorage.setItem('clearair_challenges', JSON.stringify(joinedChallenges));
  }, [joinedChallenges]);

  const refreshAqi = async (city?: string, area?: string, lat?: number, lon?: number) => {
    setAqiLoading(true);
    setAqiError(null);
    try {
      const params = new URLSearchParams({
        city: city ?? profile.city,
        area: area ?? profile.area,
      });
      if (lat !== undefined && lon !== undefined) {
        params.set('lat', String(lat));
        params.set('lon', String(lon));
      }
      const res = await fetch(`/api/aqi?${params.toString()}`);
      if (!res.ok) throw new Error('Failed to load AQI data');
      const data: AqiData = await res.json();
      setAqiData(data);
    } catch (err) {
      setAqiError(err instanceof Error ? err.message : 'Unable to reach AQI service.');
    } finally {
      setAqiLoading(false);
    }
  };

  const refreshSocialUsers = async () => {
    try {
      const res = await fetch('/api/users?currentUserId=u-me');
      const data = await res.json();
      if (Array.isArray(data.users)) setSocialUsers(data.users);
      if (data.currentUser) setCurrentUser(data.currentUser);
    } catch {}
  };

  const refreshNotifications = async () => {
    try {
      const res = await fetch('/api/notifications?userId=u-me');
      const data = await res.json();
      if (Array.isArray(data.notifications)) setSocialNotifications(data.notifications);
    } catch {}
  };

  const toggleFollowUser = async (targetId: string) => {
    try {
      const res = await fetch(`/api/users/${targetId}/follow`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentUserId: 'u-me' }),
      });
      if (res.ok) await refreshSocialUsers();
    } catch {}
  };

  const openUserProfile = (userId: string) => {
    setViewedProfileId(userId);
    setActivePage('social-profile');
  };

  useEffect(() => {
    refreshAqi(profile.city, profile.area);
    refreshSocialUsers();
    refreshNotifications();
    fetch('/api/news')
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d.articles)) setNewsHeadlines(d.articles.slice(0, 4));
      })
      .catch(() => {});
    fetch('/api/health')
      .then((r) => r.json())
      .then((d) => {
        if (d.integrations) setIntegrations(d.integrations);
      })
      .catch(() => {});
  }, []);

  const updateProfile = (updates: Partial<UserProfile>) => {
    setProfile((prev) => ({ ...prev, ...updates }));
  };

  const toggleDarkMode = () => setDarkMode((d) => !d);

  const addChatMessage = (msg: ChatMessage) => {
    setChatMessages((prev) => [...prev, msg]);
  };

  const clearChat = () => setChatMessages([]);

  const toggleRoutineItem = (id: string) => {
    setRoutine((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const nextCompleted = !item.completed;
        setImpact((imp) => ({
          ...imp,
          sustainableActivitiesCompleted: Math.max(
            0,
            imp.sustainableActivitiesCompleted + (nextCompleted ? 1 : -1)
          ),
        }));
        return { ...item, completed: nextCompleted };
      })
    );
  };

  const toggleIndoorChecklist = (id: string) => {
    setIndoorChecklist((prev) => {
      const next = !prev[id];
      setImpact((imp) => ({
        ...imp,
        sustainableActivitiesCompleted: Math.max(
          0,
          imp.sustainableActivitiesCompleted + (next ? 1 : -1)
        ),
      }));
      return { ...prev, [id]: next };
    });
  };

  const logGreenTrip = (co2SavedKg: number, isPublicTransport: boolean) => {
    setImpact((prev) => {
      const updatedWeekly = [...prev.weeklyProgress];
      const lastW = updatedWeekly[updatedWeekly.length - 1];
      updatedWeekly[updatedWeekly.length - 1] = {
        ...lastW,
        co2SavedKg: +(lastW.co2SavedKg + co2SavedKg).toFixed(2),
        tripsAvoided: lastW.tripsAvoided + 1,
      };
      const updatedMonthly = [...prev.monthlyProgress];
      const lastM = updatedMonthly[updatedMonthly.length - 1];
      updatedMonthly[updatedMonthly.length - 1] = {
        ...lastM,
        co2SavedKg: +(lastM.co2SavedKg + co2SavedKg).toFixed(2),
        activities: lastM.activities + 1,
      };
      return {
        ...prev,
        co2SavedKg: +(prev.co2SavedKg + co2SavedKg).toFixed(2),
        privateTripsAvoided: prev.privateTripsAvoided + 1,
        publicTransportTrips: prev.publicTransportTrips + (isPublicTransport ? 1 : 0),
        sustainableActivitiesCompleted: prev.sustainableActivitiesCompleted + 1,
        weeklyProgress: updatedWeekly,
        monthlyProgress: updatedMonthly,
      };
    });
  };

  const toggleChallenge = (id: string) => {
    setJoinedChallenges((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]
    );
  };

  const alerts = useMemo(() => deriveAlertsFromReadings(aqiData, profile), [aqiData, profile]);

  return (
    <AppContext.Provider
      value={{
        activePage,
        setActivePage,
        darkMode,
        toggleDarkMode,
        profile,
        updateProfile,
        showOnboarding,
        setShowOnboarding,
        aqiData,
        aqiLoading,
        aqiError,
        refreshAqi,
        chatMessages,
        addChatMessage,
        clearChat,
        routine,
        setRoutine,
        toggleRoutineItem,
        indoorChecklist,
        toggleIndoorChecklist,
        impact,
        logGreenTrip,
        joinedChallenges,
        toggleChallenge,
        alerts,
        integrations,
        socialUsers,
        currentUser,
        refreshSocialUsers,
        toggleFollowUser,
        socialNotifications,
        refreshNotifications,
        newsHeadlines,
        exploreQuery,
        setExploreQuery,
        viewedProfileId,
        openUserProfile,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
