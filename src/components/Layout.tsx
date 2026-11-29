import React, { useState } from 'react';
import {
  LayoutDashboard,
  Sparkles,
  CalendarCheck,
  Home,
  Bike,
  Leaf,
  Users,
  BellRing,
  BookOpen,
  Settings,
  Menu,
  X,
  ChevronLeft,
  ChevronRight,
  Sun,
  Moon,
  MapPin,
  Wind,
  Compass,
  Newspaper,
  Rss,
  CircleDot,
  Trophy,
  Bell,
  MessageSquare,
  UserCircle,
  AlertOctagon,
  ShieldCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PageId } from '../types';
import { getAqiBadgeClasses } from '../utils/cpcb';
import { RightSidebar } from './RightSidebar';

interface NavItem {
  id: PageId;
  label: string;
  shortLabel: string;
  icon: React.FC<{ className?: string }>;
}

export const CORE_NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Home & AQI', shortLabel: 'Home', icon: LayoutDashboard },
  { id: 'assistant', label: 'AI Smog Assistant', shortLabel: 'AI Chat', icon: Sparkles },
  { id: 'daily-plan', label: 'Daily Routine', shortLabel: 'Routine', icon: CalendarCheck },
  { id: 'indoor', label: 'Indoor Air Hacks', shortLabel: 'Indoor', icon: Wind },
  { id: 'travel', label: 'Travel Green', shortLabel: 'Travel', icon: Bike },
  { id: 'impact', label: 'Choice & Impact', shortLabel: 'Impact', icon: Leaf },
  { id: 'alerts', label: 'Pollution Alerts', shortLabel: 'Alerts', icon: BellRing },
  { id: 'learn', label: 'Learn & Explore', shortLabel: 'Learn', icon: BookOpen },
];

export const COMMUNITY_NAV_ITEMS: NavItem[] = [
  { id: 'feed', label: 'Community Feed', shortLabel: 'Feed', icon: Home },
  { id: 'news', label: 'Clean Air News', shortLabel: 'News', icon: Newspaper },
  { id: 'community', label: 'Communities', shortLabel: 'Groups', icon: Users },
  { id: 'challenges', label: 'Challenges', shortLabel: 'Challenges', icon: Trophy },
  { id: 'reports', label: 'Report Pollution', shortLabel: 'Report', icon: AlertOctagon },
  { id: 'explore', label: 'Explore', shortLabel: 'Explore', icon: Compass },
  { id: 'my-feed', label: 'My Feed', shortLabel: 'My Feed', icon: Rss },
  { id: 'stories', label: 'Stories', shortLabel: 'Stories', icon: CircleDot },
  { id: 'notifications', label: 'Notifications', shortLabel: 'Notifs', icon: Bell },
  { id: 'messages', label: 'Messages', shortLabel: 'Chat', icon: MessageSquare },
  { id: 'social-profile', label: 'My Profile', shortLabel: 'Profile', icon: UserCircle },
  { id: 'profile', label: 'Settings', shortLabel: 'Settings', icon: Settings },
  { id: 'moderation', label: 'Safety & Moderation', shortLabel: 'Mod', icon: ShieldCheck },
];

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    activePage,
    setActivePage,
    darkMode,
    toggleDarkMode,
    aqiData,
    profile,
    socialNotifications,
    openUserProfile,
  } = useApp();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const unreadCount = socialNotifications.filter((n) => !n.read).length;

  const handleNav = (id: PageId) => {
    if (id === 'social-profile') {
      openUserProfile('u-me');
    } else {
      setActivePage(id);
    }
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderNavButton = (item: NavItem) => {
    const Icon = item.icon;
    const isActive = activePage === item.id;
    return (
      <button
        key={item.id}
        onClick={() => handleNav(item.id)}
        title={collapsed ? item.label : undefined}
        className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs sm:text-sm font-medium transition-all ${
          isActive
            ? 'bg-gradient-to-r from-emerald-600 to-sky-600 text-white shadow-xs'
            : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80'
        }`}
      >
        <Icon className="w-4 h-4 shrink-0" />
        {!collapsed && <span className="truncate">{item.label}</span>}
        {!collapsed && item.id === 'notifications' && unreadCount > 0 && (
          <span
            className={`ml-auto text-[10px] px-1.5 py-0.5 rounded-full font-bold ${
              isActive ? 'bg-white/25 text-white' : 'bg-rose-500 text-white'
            }`}
          >
            {unreadCount}
          </span>
        )}
      </button>
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-slate-50 via-emerald-50/20 to-sky-50/30 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-xl focus:bg-emerald-600 focus:text-white focus:text-xs focus:font-bold"
      >
        Skip to main content
      </a>
      {/* Sticky Top Header */}
      <header className="sticky top-0 z-30 h-16 px-4 sm:px-6 border-b border-slate-200/70 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setMobileMenuOpen(true)}
            className="lg:hidden p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label="Open menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          <button
            onClick={() => handleNav('dashboard')}
            className="flex items-center gap-2.5 text-left focus:outline-none"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500 to-sky-600 flex items-center justify-center text-white shadow-sm shrink-0">
              <Wind className="w-5 h-5" />
            </div>
            <div className="leading-tight">
              <div className="font-display font-bold text-slate-900 dark:text-white text-sm tracking-tight">
                ClearAir Saathi
              </div>
              <div className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold hidden sm:block">
                Winter Smog &amp; Clean-Air AI
              </div>
            </div>
          </button>

          <div className="hidden md:flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-3 py-1.5 rounded-full ml-2">
            <MapPin className="w-3.5 h-3.5 text-emerald-600" />
            <span>{profile.city}</span>
          </div>

          {aqiData && (
            <button
              onClick={() => handleNav('dashboard')}
              className={`hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full border ${getAqiBadgeClasses(
                aqiData.category
              )}`}
            >
              <span>AQI {aqiData.aqi ?? 'N/A'}</span>
              <span>• {aqiData.category}</span>
              {aqiData.isDemo && <span className="opacity-75">(Demo)</span>}
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => handleNav('reports')}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-800 dark:text-amber-300 text-xs font-semibold transition-colors"
          >
            <AlertOctagon className="w-3.5 h-3.5" />
            Report Pollution
          </button>

          <button
            onClick={() => handleNav('notifications')}
            className="relative p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            aria-label="Notifications"
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500" />
            )}
          </button>

          <button
            onClick={toggleDarkMode}
            className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            aria-label="Toggle theme"
          >
            {darkMode ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5" />}
          </button>

          <button
            onClick={() => handleNav('assistant')}
            className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-sky-600 hover:from-emerald-700 hover:to-sky-700 text-white text-xs font-semibold shadow-sm transition-all"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Ask AI
          </button>
        </div>
      </header>

      {/* Three-Column Desktop Body */}
      <div className="flex-1 flex max-w-[1440px] w-full mx-auto">
        {/* Left Sidebar (Desktop) */}
        <aside
          className={`hidden lg:flex flex-col sticky top-16 h-[calc(100vh-4rem)] z-20 border-r border-slate-200/80 dark:border-slate-800 bg-white/80 dark:bg-slate-900/85 backdrop-blur-md transition-all duration-300 shrink-0 ${
            collapsed ? 'w-20' : 'w-64'
          }`}
        >
          <div className="flex items-center justify-between px-3 pt-3 pb-1">
            {!collapsed && (
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 px-2">
                Smog &amp; Family Assistant
              </span>
            )}
            <button
              onClick={() => setCollapsed((c) => !c)}
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 ml-auto"
            >
              {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
            </button>
          </div>

          <nav className="flex-1 overflow-y-auto py-2 px-2.5 space-y-1">
            {CORE_NAV_ITEMS.map(renderNavButton)}

            <div className="pt-3 mt-3 border-t border-slate-200/70 dark:border-slate-800">
              {!collapsed && (
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 px-2 pb-1.5">
                  Community &amp; News
                </div>
              )}
              <div className="space-y-1">{COMMUNITY_NAV_ITEMS.map(renderNavButton)}</div>
            </div>
          </nav>
        </aside>

        {/* Center Main Content */}
        <main id="main-content" className="flex-1 min-w-0 p-4 sm:p-6 pb-24 lg:pb-8">
          {children}
        </main>

        {/* Right Sidebar (Desktop XL) */}
        <RightSidebar />
      </div>

      {/* Mobile Slide-Over Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative w-72 max-w-[85vw] bg-white dark:bg-slate-900 h-full shadow-xl flex flex-col p-4 z-10 overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-500 to-sky-600 flex items-center justify-center text-white">
                  <Wind className="w-4 h-4" />
                </div>
                <span className="font-display font-bold text-slate-900 dark:text-white">
                  ClearAir Saathi
                </span>
              </div>
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="py-3 space-y-1">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 px-2 pb-1">
                Smog &amp; Family Assistant
              </div>
              {CORE_NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activePage === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleNav(item.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium ${
                      isActive
                        ? 'bg-gradient-to-r from-emerald-600 to-sky-600 text-white'
                        : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </button>
                );
              })}

              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 px-2 pt-4 pb-1">
                Community &amp; News
              </div>
              {COMMUNITY_NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activePage === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleNav(item.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium ${
                      isActive
                        ? 'bg-gradient-to-r from-emerald-600 to-sky-600 text-white'
                        : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Mobile Bottom Navigation Bar */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 grid grid-cols-5 h-16 px-1">
        {[
          { id: 'dashboard' as const, label: 'Home', icon: LayoutDashboard },
          { id: 'assistant' as const, label: 'AI Chat', icon: Sparkles },
          { id: 'daily-plan' as const, label: 'Routine', icon: CalendarCheck },
          { id: 'indoor' as const, label: 'Indoor', icon: Wind },
          { id: 'impact' as const, label: 'Impact', icon: Leaf },
        ].map((item) => {
          const Icon = item.icon;
          const isActive = activePage === item.id;
          return (
            <button
              key={item.id}
              onClick={() => handleNav(item.id)}
              className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium ${
                isActive
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};
