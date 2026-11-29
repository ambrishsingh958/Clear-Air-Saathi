import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { AppProvider } from '../context/AppContext';
import { IndoorPage } from '../pages/IndoorPage';
import { TravelPage } from '../pages/TravelPage';
import { LearnPage } from '../pages/LearnPage';
import { DashboardPage } from '../pages/DashboardPage';
import { AssistantPage } from '../pages/AssistantPage';
import { DailyPlanPage } from '../pages/DailyPlanPage';
import { ImpactPage } from '../pages/ImpactPage';
import { AlertsPage } from '../pages/AlertsPage';
import { ErrorBoundary } from '../components/ErrorBoundary';

vi.mock('recharts', async () => {
  const actual = await vi.importActual<typeof import('recharts')>('recharts');
  return {
    ...actual,
    ResponsiveContainer: ({ children }: { children: React.ReactNode }) => (
      <div style={{ width: 400, height: 240 }}>{children}</div>
    ),
  };
});

function mockFetch(chatFail = false) {
  globalThis.fetch = vi.fn(async (input: RequestInfo | URL) => {
    const url = String(input);
    if (url.includes('/api/aqi')) {
      return new Response(
        JSON.stringify({
          location: { city: 'Delhi', area: 'Anand Vihar', matchedStation: 'Delhi' },
          standard: 'Indian CPCB NAQI (0–500)',
          aqi: 360,
          category: 'Very Poor',
          color: '#dc2626',
          impact: 'Respiratory illness on prolonged exposure.',
          precaution: 'Keep children indoors.',
          pollutants: { pm25: 198, pm10: 342, no2: 68, so2: 18, co: 2.4, o3: 34 },
          weather: { temperature: 14, humidity: 72, windSpeed: 5.2 },
          hourlyTrend: [{ time: '08:00', aqi: 360, pm25: 198 }],
          historicalTrend: [{ day: 'Mon', aqi: 350, pm25: 180 }],
          lastUpdated: new Date().toISOString(),
          isDemo: true,
          source: 'Demo Mode',
          notice: 'Demo Mode sample data.',
        }),
        { status: 200 }
      );
    }
    if (url.includes('/api/chat')) {
      if (chatFail) {
        return new Response(JSON.stringify({ error: 'AI service temporarily unavailable' }), { status: 500 });
      }
      return new Response(
        JSON.stringify({ reply: '### 1. Situation analysis\nDemo reply for Delhi.', isDemo: true }),
        { status: 200 }
      );
    }
    if (url.includes('/api/cities')) return new Response(JSON.stringify({ cities: [] }), { status: 200 });
    if (url.includes('/api/users')) return new Response(JSON.stringify({ users: [], currentUser: null }), { status: 200 });
    if (url.includes('/api/notifications')) return new Response(JSON.stringify({ notifications: [] }), { status: 200 });
    if (url.includes('/api/news')) return new Response(JSON.stringify({ articles: [] }), { status: 200 });
    if (url.includes('/api/health')) {
      return new Response(
        JSON.stringify({ ok: true, integrations: { geminiConfigured: false, aqiLiveConfigured: false, googleMapsConfigured: false } }),
        { status: 200 }
      );
    }
    return new Response(JSON.stringify({}), { status: 200 });
  }) as unknown as typeof fetch;
}

describe('ClearAir Saathi Frontend Pages & Components', () => {
  beforeEach(() => {
    localStorage.clear();
    mockFetch();
  });

  it('renders Dashboard with hero, CPCB AQI, Demo Mode notice, and Direct Impact cards', async () => {
    render(
      <AppProvider>
        <DashboardPage />
      </AppProvider>
    );
    expect(screen.getByText(/Every Breath Matters\. Let's Make Every Choice Count\./i)).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getByText('360')).toBeInTheDocument();
      expect(screen.getByText(/How Your Choices Make a Direct Difference Today/i)).toBeInTheDocument();
    });
  });

  it('filters Indoor Air Quality solutions and shows ozone safety warning', async () => {
    render(
      <AppProvider>
        <IndoorPage />
      </AppProvider>
    );
    expect(screen.getByText(/Safety Notice: Avoid Ozone Generators/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Low-Cost' }));
    expect(screen.getByText(/Door draft stoppers/i)).toBeInTheDocument();
    await waitFor(() => expect(globalThis.fetch).toHaveBeenCalled());
  });

  it('validates empty Travel Green form inputs', async () => {
    render(
      <AppProvider>
        <TravelPage />
      </AppProvider>
    );
    const originInput = screen.getByPlaceholderText(/Sector 62, Noida/i);
    fireEvent.change(originInput, { target: { value: '' } });
    fireEvent.click(screen.getByRole('button', { name: /Compare Green Routes/i }));
    expect(screen.getByText(/Please enter both a starting location and a destination\./i)).toBeInTheDocument();
    await waitFor(() => expect(globalThis.fetch).toHaveBeenCalled());
  });

  it('updates score on Learn & Explore interactive quiz', () => {
    render(<LearnPage />);
    expect(screen.getByText('Score: 0/3')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: '301–400' }));
    expect(screen.getByText('Score: 1/3')).toBeInTheDocument();
  });

  it('handles AI Assistant quick question and API error state', async () => {
    mockFetch(true);
    render(
      <AppProvider>
        <AssistantPage />
      </AppProvider>
    );
    fireEvent.click(screen.getByRole('button', { name: /Is it safe to go outside today\?/i }));
    await waitFor(() => {
      expect(screen.getByText(/AI service temporarily unavailable/i)).toBeInTheDocument();
    });
  });

  it('toggles Daily Plan activity completion and updates progress', async () => {
    render(
      <AppProvider>
        <DailyPlanPage />
      </AppProvider>
    );
    expect(screen.getByText(/0\/4 completed/i)).toBeInTheDocument();
    const completeBtns = screen.getAllByRole('button', { name: /Mark completed/i });
    fireEvent.click(completeBtns[0]);
    expect(screen.getByText(/1\/4 completed/i)).toBeInTheDocument();
    await waitFor(() => expect(globalThis.fetch).toHaveBeenCalled());
  });

  it('renders My Green Impact with CO2 vs AQI disclaimer and logs a trip', async () => {
    render(
      <AppProvider>
        <ImpactPage />
      </AppProvider>
    );
    expect(screen.getByText(/do not directly represent measurable reductions in local AQI/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Log Trip/i }));
    await waitFor(() => expect(screen.getByText('10')).toBeInTheDocument());
  });

  it('derives Smart Pollution Alerts from active AQI readings', async () => {
    render(
      <AppProvider>
        <AlertsPage />
      </AppProvider>
    );
    await waitFor(() => {
      expect(screen.getByText(/Severe AQI Alert/i)).toBeInTheDocument();
      expect(screen.getByText(/High PM2\.5 Alert/i)).toBeInTheDocument();
    });
  });

  it('catches rendering errors gracefully in ErrorBoundary', () => {
    const Boom = () => {
      throw new Error('Test component crash');
    };
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    render(
      <ErrorBoundary>
        <Boom />
      </ErrorBoundary>
    );
    expect(screen.getByText(/Something went wrong/i)).toBeInTheDocument();
    expect(screen.getByText(/Test component crash/i)).toBeInTheDocument();
    spy.mockRestore();
  });
});
