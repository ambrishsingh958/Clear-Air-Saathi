// Environmental News Service
// Uses GNews / NewsAPI when configured in .env; otherwise returns clearly labeled Sample News.

const SAMPLE_NEWS = [
  {
    id: 'news-1',
    title: 'North Indian Cities Activate Winter Dust Control & Public Transit Boosters as Smog Season Peaks',
    summary:
      'Municipal authorities across Delhi NCR and Uttar Pradesh have stepped up mechanical road sweeping, anti-smog water sprinkling, and electric bus frequency to curb seasonal PM2.5 and PM10 accumulation.',
    source: 'ClearAir Sample News Digest (Demo)',
    publishedAt: new Date(Date.now() - 3 * 3600 * 1000).toISOString(),
    location: 'Delhi NCR & North India',
    category: 'Winter Smog',
    section: 'Breaking',
    imageUrl:
      'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=900&q=80',
    url: 'https://cpcb.nic.in/',
    isSample: true,
  },
  {
    id: 'news-2',
    title: 'Electric Bus Fleets Expand Across Major Indian Metros to Cut Tailpipe Particulate Emissions',
    summary:
      'Several state transport corporations announced new zero-tailpipe electric bus corridors connecting residential suburbs with Metro stations, aiming to make daily commuting cleaner and more affordable.',
    source: 'ClearAir Sample News Digest (Demo)',
    publishedAt: new Date(Date.now() - 7 * 3600 * 1000).toISOString(),
    location: 'National (India)',
    category: 'Sustainable Living',
    section: 'National',
    imageUrl:
      'https://images.unsplash.com/photo-1570125909232-eb263c188f7e?auto=format&fit=crop&w=900&q=80',
    url: 'https://mohua.gov.in/',
    isSample: true,
  },
  {
    id: 'news-3',
    title: 'Atmospheric Researchers Highlight Why Calm Winter Winds Trap Urban PM2.5 Near Ground Level',
    summary:
      'A new seasonal meteorology briefing explains how shallow boundary layers and nocturnal temperature inversions concentrate traffic and biomass smoke between 5:00 AM and 9:00 AM.',
    source: 'ClearAir Sample Science Brief (Demo)',
    publishedAt: new Date(Date.now() - 12 * 3600 * 1000).toISOString(),
    location: 'Lucknow & Indo-Gangetic Plain',
    category: 'Science and Technology',
    section: 'Science',
    imageUrl:
      'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=900&q=80',
    url: 'https://tropmet.res.in/',
    isSample: true,
  },
  {
    id: 'news-4',
    title: 'State Pollution Boards Issue Updated Graded Response Guidelines for Construction & Open Burning',
    summary:
      'Updated winter action plans mandate covered transport of construction materials, strict bans on open waste burning, and rapid response teams for citizen-reported smoke hotspots.',
    source: 'ClearAir Sample Policy Brief (Demo)',
    publishedAt: new Date(Date.now() - 18 * 3600 * 1000).toISOString(),
    location: 'Delhi, Gurugram & Noida',
    category: 'Government Policies',
    section: 'Government',
    imageUrl:
      'https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?auto=format&fit=crop&w=900&q=80',
    url: 'https://caqm.nic.in/',
    isSample: true,
  },
  {
    id: 'news-5',
    title: 'Global Cities Invest in Urban Tree Canopies & Low-Emission Zones to Lower Heat and Smog',
    summary:
      'International climate-city networks report measurable local cooling and improved pedestrian air comfort where shaded transit corridors replace high-idling traffic lanes.',
    source: 'ClearAir Sample Global Climate Brief (Demo)',
    publishedAt: new Date(Date.now() - 24 * 3600 * 1000).toISOString(),
    location: 'Global',
    category: 'Climate Change',
    section: 'Global',
    imageUrl:
      'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=900&q=80',
    url: 'https://www.unep.org/',
    isSample: true,
  },
  {
    id: 'news-6',
    title: 'Neighborhood Schools Launch No-Idling Drop-Off Zones to Protect Children’s Breathing Air',
    summary:
      'Parent-teacher associations in multiple cities are encouraging drivers to switch off engines during school pickup hours, reducing localized exhaust spikes near playgrounds.',
    source: 'ClearAir Sample Community News (Demo)',
    publishedAt: new Date(Date.now() - 30 * 3600 * 1000).toISOString(),
    location: 'Bengaluru, Mumbai & Kolkata',
    category: 'Air Pollution',
    section: 'City',
    imageUrl:
      'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=900&q=80',
    url: 'https://www.who.int/',
    isSample: true,
  },
];

export async function fetchEnvironmentalNews({ category = 'All News', q = '', city = '', page = 1, limit = 12 }) {
  const gnewsKey = process.env.GNEWS_API_KEY?.trim();
  const newsApiKey = process.env.NEWSAPI_KEY?.trim();

  let articles = null;
  let isSample = true;
  let providerNotice =
    'Showing clearly labeled Sample News because no live News API key (GNEWS_API_KEY or NEWSAPI_KEY) is configured in .env.';

  const queryTerm = q.trim() || (city.trim() ? `air pollution ${city.trim()}` : 'air pollution OR winter smog OR clean energy climate');

  if (gnewsKey) {
    try {
      const url = `https://gnews.io/api/v4/search?q=${encodeURIComponent(queryTerm)}&lang=en&max=12&apikey=${gnewsKey}`;
      const res = await fetch(url);
      const data = await res.json();
      if (Array.isArray(data.articles) && data.articles.length > 0) {
        articles = data.articles.map((a, idx) => ({
          id: `gnews-${idx}-${Date.now()}`,
          title: a.title,
          summary: a.description || a.content || '',
          source: a.source?.name || 'GNews Source',
          publishedAt: a.publishedAt || new Date().toISOString(),
          location: city || 'Global / National',
          category: category !== 'All News' ? category : 'Air Pollution',
          section: idx === 0 ? 'Breaking' : 'Latest',
          imageUrl: a.image || SAMPLE_NEWS[idx % SAMPLE_NEWS.length].imageUrl,
          url: a.url,
          isSample: false,
        }));
        isSample = false;
        providerNotice = null;
      }
    } catch (err) {
      console.warn('GNews fetch failed, using sample news:', err.message);
    }
  } else if (newsApiKey) {
    try {
      const url = `https://newsapi.org/v2/everything?q=${encodeURIComponent(queryTerm)}&language=en&sortBy=publishedAt&pageSize=12&apiKey=${newsApiKey}`;
      const res = await fetch(url);
      const data = await res.json();
      if (Array.isArray(data.articles) && data.articles.length > 0) {
        articles = data.articles
          .filter((a) => a.title && a.title !== '[Removed]')
          .map((a, idx) => ({
            id: `newsapi-${idx}-${Date.now()}`,
            title: a.title,
            summary: a.description || a.content || '',
            source: a.source?.name || 'NewsAPI Source',
            publishedAt: a.publishedAt || new Date().toISOString(),
            location: city || 'Global / National',
            category: category !== 'All News' ? category : 'Air Pollution',
            section: idx === 0 ? 'Breaking' : 'Latest',
            imageUrl: a.urlToImage || SAMPLE_NEWS[idx % SAMPLE_NEWS.length].imageUrl,
            url: a.url,
            isSample: false,
          }));
        isSample = false;
        providerNotice = null;
      }
    } catch (err) {
      console.warn('NewsAPI fetch failed, using sample news:', err.message);
    }
  }

  let list = articles || SAMPLE_NEWS;

  // Deduplicate articles by normalized title or URL
  const seen = new Set();
  list = list.filter((item) => {
    const key = `${(item.title || '').trim().toLowerCase()}|${(item.url || '').trim().toLowerCase()}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  if (category && category !== 'All News') {
    list = list.filter((item) => {
      if (category === 'Local City News') {
        return city ? item.location.toLowerCase().includes(city.toLowerCase()) || item.section === 'City' : item.section === 'City';
      }
      return item.category.toLowerCase() === category.toLowerCase();
    });
  }

  if (q.trim()) {
    const kw = q.trim().toLowerCase();
    list = list.filter(
      (item) =>
        item.title.toLowerCase().includes(kw) ||
        item.summary.toLowerCase().includes(kw) ||
        item.location.toLowerCase().includes(kw) ||
        item.category.toLowerCase().includes(kw)
    );
  }

  const safePage = Math.max(1, Number(page) || 1);
  const safeLimit = Math.min(20, Math.max(1, Number(limit) || 12));
  const total = list.length;
  const paginated = list.slice((safePage - 1) * safeLimit, safePage * safeLimit);

  return {
    articles: paginated,
    total,
    page: safePage,
    totalPages: Math.max(1, Math.ceil(total / safeLimit)),
    isSample,
    notice: providerNotice,
  };
}
