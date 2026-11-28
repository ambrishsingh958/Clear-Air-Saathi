import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { AppProvider } from '../context/AppContext';
import { IndoorPage } from '../pages/IndoorPage';
import { TravelPage } from '../pages/TravelPage';
import { LearnPage } from '../pages/LearnPage';
import { DashboardPage } from '../pages/DashboardPage';
import { ErrorBoundary } from '../components/ErrorBoundary';

function mockFetch() {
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
    if (url.includes('/api/cities')) {
      return new Response(JSON.stringify({ cities: [] }), { status: 200 });
    }
    if (url.includes('/api/users')) {
      return new Response(JSON.stringify({ users: [], currentUser: null }), { status: 200 });
    }
    if (url.includes('/api/notifications')) {
      return new Response(JSON.stringify({ notifications: [] }), { status: 200 });
    }
    if (url.includes('/api/news')) {
      return new Response(JSON.stringify({ articles: [] }), { status: 200 });
    }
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
    expect(
      screen.getByText(/Every Breath Matters\. Let's Make Every Choice Count\./i)
    ).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getByText('360')).toBeInTheDocument();
      expect(screen.getByText(/How Your Choices Make a Direct Difference Today/i)).toBeInTheDocument();
    });
  });

  it('filters and toggles Indoor Air Quality solutions and shows ozone warning', async () => {
    render(
      <AppProvider>
        <IndoorPage />
      </AppProvider>
    );
    expect(screen.getByText(/Safety Notice: Avoid Ozone Generators/i)).toBeInTheDocument();
    const lowCostBtn = screen.getByRole('button', { name: 'Low-Cost' });
    fireEvent.click(lowCostBtn);
    expect(screen.getByText(/Door draft stoppers/i)).toBeInTheDocument();
  });

  it('validates empty Travel Green form inputs with accessible error message', async () => {
    render(
      <AppProvider>
        <TravelPage />
      </AppProvider>
    );
    const originInput = screen.getByPlaceholderText(/Sector 62, Noida/i);
    fireEvent.change(originInput, { target: { value: '' } });
    fireEvent.click(screen.getByRole('button', { name: /Compare Green Routes/i }));
    expect(
      screen.getByText(/Please enter both a starting location and a destination\./i)
    ).toBeInTheDocument();
  });

  it('updates score on Learn & Explore interactive quiz', async () => {
    render(<LearnPage />);
    expect(screen.getByText('Score: 0/3')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: '301–400' }));
    expect(screen.getByText('Score: 1/3')).toBeInTheDocument();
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
