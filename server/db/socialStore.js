import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_DIR = process.env.VERCEL
  ? path.join('/tmp', 'clearair-saathi-data')
  : path.resolve(__dirname, '../data');
const DB_FILE = path.join(DB_DIR, 'social-db.json');

const now = Date.now();
const hoursAgo = (h) => new Date(now - h * 3600 * 1000).toISOString();
const hoursFromNow = (h) => new Date(now + h * 3600 * 1000).toISOString();

function createInitialDb() {
  return {
    users: [
      {
        id: 'u-me',
        username: 'saathi_member',
        displayName: 'Aarav & Family',
        avatar: 'https://api.dicebear.com/9.x/avataaars/svg?seed=Aarav',
        bio: 'Parent & daily Metro commuter working toward cleaner winter air for our neighborhood.',
        city: 'Delhi',
        followers: ['u-meera', 'u-lucknow', 'u-student'],
        following: ['u-meera', 'u-metro', 'u-lucknow'],
        points: 245,
        badges: ['Clean-Air Starter', 'Metro Commuter'],
        blockedUsers: [],
        mutedUsers: [],
        role: 'moderator',
      },
      {
        id: 'u-meera',
        username: 'dr_meera_env',
        displayName: 'Dr. Meera Nair',
        avatar: 'https://api.dicebear.com/9.x/avataaars/svg?seed=Meera',
        bio: 'Urban air-quality researcher & indoor air educator. Sharing science-backed winter smog tips.',
        city: 'Delhi',
        followers: ['u-me', 'u-student', 'u-metro'],
        following: ['u-me', 'u-lucknow'],
        points: 680,
        badges: ['Verified Educator', 'HEPA Advocate', 'Top Contributor'],
        blockedUsers: [],
        mutedUsers: [],
        role: 'member',
      },
      {
        id: 'u-metro',
        username: 'metro_commuter',
        displayName: 'Rohan Verma',
        avatar: 'https://api.dicebear.com/9.x/avataaars/svg?seed=Rohan',
        bio: 'Switched from solo car to Delhi Metro + cycling. Tracking every kg of CO2 avoided!',
        city: 'Gurugram',
        followers: ['u-me', 'u-meera'],
        following: ['u-me'],
        points: 520,
        badges: ['Green Commute Champion', 'Zero Idling'],
        blockedUsers: [],
        mutedUsers: [],
        role: 'member',
      },
      {
        id: 'u-lucknow',
        username: 'lucknow_greens',
        displayName: 'Ananya Tiwari',
        avatar: 'https://api.dicebear.com/9.x/avataaars/svg?seed=Ananya',
        bio: 'Urban gardener & community organizer in Gomti Nagar, Lucknow.',
        city: 'Lucknow',
        followers: ['u-me', 'u-student'],
        following: ['u-me', 'u-meera'],
        points: 430,
        badges: ['Tree Planter', 'Community Builder'],
        blockedUsers: [],
        mutedUsers: [],
        role: 'member',
      },
      {
        id: 'u-student',
        username: 'students_cleanair',
        displayName: 'Kabir Sen',
        avatar: 'https://api.dicebear.com/9.x/avataaars/svg?seed=Kabir',
        bio: 'College eco-club coordinator running anti-idling drives outside schools.',
        city: 'Kolkata',
        followers: ['u-meera'],
        following: ['u-me', 'u-lucknow'],
        points: 310,
        badges: ['Youth Leader', 'No Idling'],
        blockedUsers: [],
        mutedUsers: [],
        role: 'member',
      },
    ],
    posts: [
      {
        id: 'p-1',
        authorId: 'u-meera',
        category: 'Environmental Awareness',
        content:
          'Quick winter smog reminder: early morning inversions (5–9 AM) trap PM2.5 close to breathing height. If you exercise, shift workouts indoors or to mid-afternoon when dispersion improves! #BeatWinterSmog #AQIAwareness',
        imageUrl: '',
        city: 'Delhi',
        locality: 'Central Delhi',
        shareLocation: true,
        attachedAqi: { aqi: 360, category: 'Very Poor', isDemo: true },
        hashtags: ['#BeatWinterSmog', '#AQIAwareness'],
        likes: ['u-me', 'u-metro', 'u-student'],
        bookmarks: ['u-me'],
        shares: 14,
        comments: [
          {
            id: 'c-1',
            authorId: 'u-me',
            text: 'Super helpful! We moved our morning walk to indoor stretching today.',
            createdAt: hoursAgo(2),
            replies: [
              {
                id: 'r-1',
                authorId: 'u-meera',
                text: 'Great choice for your family—especially with children at home!',
                createdAt: hoursAgo(1.5),
              },
            ],
          },
        ],
        reportedBy: [],
        createdAt: hoursAgo(3),
      },
      {
        id: 'p-2',
        authorId: 'u-metro',
        category: 'Lifestyle Achievement',
        content:
          'Completed Day 5 of my 7-Day Sustainable Travel Challenge! Took the Metro instead of driving solo from Gurugram to Central Delhi—saved ~2.8 kg est. CO2 and skipped 40 minutes of highway congestion. #GreenCommute #CleanAirForAll',
        imageUrl:
          'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=900&q=80',
        city: 'Gurugram',
        locality: 'DLF Phase IV',
        shareLocation: true,
        attachedAqi: null,
        hashtags: ['#GreenCommute', '#CleanAirForAll'],
        likes: ['u-me', 'u-lucknow'],
        bookmarks: [],
        shares: 9,
        comments: [],
        reportedBy: [],
        createdAt: hoursAgo(6),
      },
      {
        id: 'p-3',
        authorId: 'u-lucknow',
        category: 'Community Event',
        content:
          'Join our Lucknow Green City Sunday plantation & composting meetup at Janeshwar Mishra Park Gate 2 (9:00 AM). Bring reusable water bottles! #SustainableCities #BreatheBetter',
        imageUrl:
          'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=900&q=80',
        city: 'Lucknow',
        locality: 'Gomti Nagar',
        shareLocation: true,
        attachedAqi: null,
        hashtags: ['#SustainableCities', '#BreatheBetter'],
        likes: ['u-me', 'u-student', 'u-meera'],
        bookmarks: ['u-me'],
        shares: 21,
        comments: [],
        reportedBy: [],
        createdAt: hoursAgo(11),
      },
    ],
    stories: [
      {
        id: 's-1',
        authorId: 'u-meera',
        type: 'alert',
        mediaUrl: '',
        text: 'Morning Smog Tip: Keep windows sealed until 12 PM today & run kitchen exhaust while cooking.',
        bgGradient: 'from-rose-600 to-amber-600',
        city: 'Delhi',
        visibility: 'public',
        reactions: [{ userId: 'u-me', emoji: '🙏' }],
        replies: [],
        createdAt: hoursAgo(4),
        expiresAt: hoursFromNow(20),
      },
      {
        id: 's-2',
        authorId: 'u-metro',
        type: 'green-activity',
        mediaUrl:
          'https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&w=700&q=80',
        text: 'Last-mile cycling to the Metro station! Zero tailpipe emissions.',
        bgGradient: 'from-emerald-600 to-sky-600',
        city: 'Gurugram',
        visibility: 'public',
        reactions: [{ userId: 'u-me', emoji: '🌿' }],
        replies: [],
        createdAt: hoursAgo(2),
        expiresAt: hoursFromNow(22),
      },
      {
        id: 's-3',
        authorId: 'u-lucknow',
        type: 'text',
        mediaUrl: '',
        text: '50 native saplings ready for Sunday’s community plantation in Lucknow!',
        bgGradient: 'from-teal-600 to-emerald-700',
        city: 'Lucknow',
        visibility: 'public',
        reactions: [],
        replies: [],
        createdAt: hoursAgo(1),
        expiresAt: hoursFromNow(23),
      },
    ],
    communities: [
      {
        id: 'comm-delhi',
        name: 'Delhi Clean Air Community',
        city: 'Delhi',
        description:
          'Families, commuters, and educators sharing practical winter smog protection, HEPA tips, and Metro carpool routes.',
        members: ['u-me', 'u-meera', 'u-metro'],
        moderators: ['u-me', 'u-meera'],
        events: [
          { id: 'ev-1', title: 'Car-Free Sunday Walk & AQI Literacy', date: 'This Sunday, 11:00 AM', location: 'Lodhi Garden Gate 1' },
        ],
        posts: [
          {
            id: 'cp-1',
            authorId: 'u-meera',
            title: 'Pinned: Winter Smog Household Checklist',
            content: 'Remember to damp-mop instead of dry sweeping and avoid indoor incense on Very Poor AQI days.',
            isAnnouncement: true,
            createdAt: hoursAgo(12),
          },
        ],
      },
      {
        id: 'comm-lucknow',
        name: 'Lucknow Green City',
        city: 'Lucknow',
        description: 'Native tree plantation, dust control, and clean-neighborhood initiatives across Lucknow.',
        members: ['u-me', 'u-lucknow'],
        moderators: ['u-lucknow'],
        events: [
          { id: 'ev-2', title: 'Sapling Care & Composting Drive', date: 'Next Saturday, 9:00 AM', location: 'Gomti Nagar' },
        ],
        posts: [],
      },
      {
        id: 'comm-students',
        name: 'Students for Clean Air',
        city: 'Pan-India',
        description: 'Campus eco-clubs organizing cycling rallies, anti-idling zones, and climate workshops.',
        members: ['u-student', 'u-meera'],
        moderators: ['u-student'],
        events: [],
        posts: [],
      },
      {
        id: 'comm-sustainable',
        name: 'Sustainable Living India',
        city: 'Pan-India',
        description: 'Low-waste living, energy efficiency, and clean indoor habits for Indian households.',
        members: ['u-me', 'u-lucknow'],
        moderators: ['u-me'],
        events: [],
        posts: [],
      },
      {
        id: 'comm-schools',
        name: 'Pollution-Free Schools',
        city: 'Delhi NCR',
        description: 'Parents and teachers advocating for no-idling school gates and clean-air classrooms.',
        members: ['u-me', 'u-meera'],
        moderators: ['u-meera'],
        events: [],
        posts: [],
      },
      {
        id: 'comm-garden',
        name: 'Urban Gardening Community',
        city: 'Pan-India',
        description: 'Balcony gardens, native shrubs, and community greening tips.',
        members: ['u-lucknow'],
        moderators: ['u-lucknow'],
        events: [],
        posts: [],
      },
      {
        id: 'comm-transport',
        name: 'Green Transportation Network',
        city: 'Pan-India',
        description: 'Metro, electric buses, cycling corridors, and neighborhood carpooling.',
        members: ['u-metro', 'u-me'],
        moderators: ['u-metro'],
        events: [],
        posts: [],
      },
    ],
    pollutionReports: [
      {
        id: 'rep-1',
        reporterAlias: 'Community Observer #104',
        category: 'Garbage Burning',
        description: 'Open dry leaf and plastic waste burning noticed near outer service road.',
        imageUrl: '',
        generalLocation: 'East Industrial Belt (General Zone)',
        city: 'Delhi',
        status: 'Under Review',
        upvotes: ['u-me', 'u-meera'],
        createdAt: hoursAgo(5),
      },
      {
        id: 'rep-2',
        reporterAlias: 'Community Observer #219',
        category: 'Construction Dust',
        description: 'Uncovered sand/debris pile kicking up dust during afternoon traffic.',
        imageUrl: '',
        generalLocation: 'Sector 62 Main Arterial (General Zone)',
        city: 'Noida',
        status: 'Submitted',
        upvotes: ['u-metro'],
        createdAt: hoursAgo(9),
      },
    ],
    challenges: [
      {
        id: 'ch-7days-nocar',
        title: 'Seven Days Without Unnecessary Car Trips',
        description: 'Choose walking, cycling, Metro, or bus for short and medium daily errands.',
        pointsPerCheckIn: 30,
        badge: 'Car-Free Streak',
        participants: ['u-me', 'u-metro'],
        logs: [
          { id: 'cl-1', userId: 'u-metro', note: 'Day 5 completed via Metro!', photoUrl: '', points: 30, createdAt: hoursAgo(6) },
        ],
      },
      {
        id: 'ch-green-commute',
        title: 'Green Commute Week',
        description: 'Log 5 sustainable public transit or carpool commutes this week.',
        pointsPerCheckIn: 25,
        badge: 'Green Commuter',
        participants: ['u-me', 'u-metro', 'u-student'],
        logs: [],
      },
      {
        id: 'ch-clean-home',
        title: 'Clean Air at Home',
        description: 'Practice damp mopping, kitchen exhaust use, and zero indoor incense/smoke.',
        pointsPerCheckIn: 20,
        badge: 'Clean Home Guardian',
        participants: ['u-me', 'u-meera'],
        logs: [],
      },
      {
        id: 'ch-no-idling',
        title: 'No Vehicle Idling',
        description: 'Turn off your engine at traffic signals (>15s) and school pickup lines.',
        pointsPerCheckIn: 20,
        badge: 'Zero Idling Ally',
        participants: ['u-student', 'u-metro'],
        logs: [],
      },
      {
        id: 'ch-plant-tree',
        title: 'Plant a Tree',
        description: 'Plant and care for a native sapling in your neighborhood or community park.',
        pointsPerCheckIn: 50,
        badge: 'Urban Forester',
        participants: ['u-lucknow'],
        logs: [],
      },
      {
        id: 'ch-reduce-indoor',
        title: 'Reduce Indoor Pollution Sources',
        description: 'Audit and eliminate indoor smoke, aerosol sprays, and dry-dusting habits.',
        pointsPerCheckIn: 25,
        badge: 'Indoor Air Pro',
        participants: ['u-meera', 'u-me'],
        logs: [],
      },
    ],
    notifications: [
      {
        id: 'n-1',
        userId: 'u-me',
        type: 'comment',
        text: 'Dr. Meera Nair replied to your comment on her winter smog post.',
        read: false,
        createdAt: hoursAgo(1.5),
      },
      {
        id: 'n-2',
        userId: 'u-me',
        type: 'pollution_alert',
        text: 'City Alert: Delhi sample CPCB AQI is 360 (Very Poor). Check indoor precautions.',
        read: false,
        createdAt: hoursAgo(3),
      },
      {
        id: 'n-3',
        userId: 'u-me',
        type: 'news_update',
        text: 'Latest News: Winter smog preparedness & transit expansion updates available.',
        read: true,
        createdAt: hoursAgo(7),
      },
    ],
    messages: [
      {
        id: 'm-1',
        fromUserId: 'u-meera',
        toUserId: 'u-me',
        text: 'Hi Aarav! Welcome to the Delhi Clean Air Community. Let me know if you need HEPA sizing tips.',
        createdAt: hoursAgo(8),
      },
      {
        id: 'm-2',
        fromUserId: 'u-me',
        toUserId: 'u-meera',
        text: 'Thanks Dr. Meera! Your morning inversion tips really helped our family today.',
        createdAt: hoursAgo(7),
      },
    ],
  };
}

let cachedDb = null;

export function getDb() {
  if (cachedDb) return cachedDb;
  if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true });
  }
  if (fs.existsSync(DB_FILE)) {
    try {
      cachedDb = JSON.parse(fs.readFileSync(DB_FILE, 'utf-8'));
      return cachedDb;
    } catch {
      // fall through to re-seed if file is corrupted
    }
  }
  cachedDb = createInitialDb();
  saveDb();
  return cachedDb;
}

export function saveDb() {
  if (!cachedDb) return;
  if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true });
  }
  fs.writeFileSync(DB_FILE, JSON.stringify(cachedDb, null, 2), 'utf-8');
}
