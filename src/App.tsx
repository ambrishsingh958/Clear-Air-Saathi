import React, { Suspense, lazy } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Layout } from './components/Layout';
import { OnboardingModal } from './components/OnboardingModal';
import { ErrorBoundary } from './components/ErrorBoundary';

const DashboardPage = lazy(() => import('./pages/DashboardPage').then((m) => ({ default: m.DashboardPage })));
const AssistantPage = lazy(() => import('./pages/AssistantPage').then((m) => ({ default: m.AssistantPage })));
const DailyPlanPage = lazy(() => import('./pages/DailyPlanPage').then((m) => ({ default: m.DailyPlanPage })));
const IndoorPage = lazy(() => import('./pages/IndoorPage').then((m) => ({ default: m.IndoorPage })));
const TravelPage = lazy(() => import('./pages/TravelPage').then((m) => ({ default: m.TravelPage })));
const ImpactPage = lazy(() => import('./pages/ImpactPage').then((m) => ({ default: m.ImpactPage })));
const AlertsPage = lazy(() => import('./pages/AlertsPage').then((m) => ({ default: m.AlertsPage })));
const LearnPage = lazy(() => import('./pages/LearnPage').then((m) => ({ default: m.LearnPage })));
const ProfilePage = lazy(() => import('./pages/ProfilePage').then((m) => ({ default: m.ProfilePage })));
const FeedPage = lazy(() => import('./pages/FeedPage').then((m) => ({ default: m.FeedPage })));
const NewsPage = lazy(() => import('./pages/NewsPage').then((m) => ({ default: m.NewsPage })));
const CommunityPage = lazy(() => import('./pages/CommunityPage').then((m) => ({ default: m.CommunityPage })));
const ReportsPage = lazy(() => import('./pages/ReportsPage').then((m) => ({ default: m.ReportsPage })));
const ChallengesPage = lazy(() => import('./pages/ChallengesPage').then((m) => ({ default: m.ChallengesPage })));
const NotificationsPage = lazy(() => import('./pages/NotificationsPage').then((m) => ({ default: m.NotificationsPage })));
const MessagesPage = lazy(() => import('./pages/MessagesPage').then((m) => ({ default: m.MessagesPage })));
const SocialProfilePage = lazy(() => import('./pages/SocialProfilePage').then((m) => ({ default: m.SocialProfilePage })));
const ModerationPage = lazy(() => import('./pages/ModerationPage').then((m) => ({ default: m.ModerationPage })));

const PageLoader: React.FC = () => (
  <div className="p-10 text-center text-xs text-slate-500 animate-pulse">
    Loading ClearAir Saathi module...
  </div>
);

const PageRouter: React.FC = () => {
  const { activePage } = useApp();

  switch (activePage) {
    case 'feed':
      return <FeedPage mode="feed" />;
    case 'my-feed':
      return <FeedPage mode="my-feed" />;
    case 'stories':
      return <FeedPage mode="stories" />;
    case 'explore':
      return <FeedPage mode="explore" />;
    case 'news':
      return <NewsPage />;
    case 'reports':
      return <ReportsPage />;
    case 'challenges':
      return <ChallengesPage />;
    case 'notifications':
      return <NotificationsPage />;
    case 'messages':
      return <MessagesPage />;
    case 'social-profile':
      return <SocialProfilePage />;
    case 'moderation':
      return <ModerationPage />;
    case 'dashboard':
      return <DashboardPage />;
    case 'assistant':
      return <AssistantPage />;
    case 'daily-plan':
      return <DailyPlanPage />;
    case 'indoor':
      return <IndoorPage />;
    case 'travel':
      return <TravelPage />;
    case 'impact':
      return <ImpactPage />;
    case 'community':
      return <CommunityPage />;
    case 'alerts':
      return <AlertsPage />;
    case 'learn':
      return <LearnPage />;
    case 'profile':
      return <ProfilePage />;
    default:
      return <DashboardPage />;
  }
};

export function App() {
  return (
    <AppProvider>
      <Layout>
        <ErrorBoundary>
          <Suspense fallback={<PageLoader />}>
            <PageRouter />
          </Suspense>
        </ErrorBoundary>
      </Layout>
      <OnboardingModal />
    </AppProvider>
  );
}

export default App;
