export type SocialKind = 'github' | 'twitter' | 'discord' | 'slack' | 'email';

export interface SocialLink {
  id: SocialKind;
  label: string;
  handle: string;
  href: string;
  copyValue?: string;
}

export interface SoftwareProject {
  id: string;
  index: string;
  title: string;
  summary: string;
  stack: string[];
  year: string;
  link: string;
  repo: string;
  image?: string;
  badge?: string;
}

export interface HardwareBuild {
  id: string;
  index: string;
  title: string;
  pipeline: string;
  summary: string;
  tools: string[];
  year: string;
  repo: string;
  image?: string;
  badge?: string;
}

export interface HackathonWin {
  id: string;
  rank: string;
  event: string;
  project: string;
  date: string;
  org: string;
  summary: string;
  link?: string;
}

export interface GalleryItem {
  id: string;
  src: string;
  caption: string;
  meta?: string;
}

export const GITHUB_USERNAME = 'MAYANK-MAHAUR';
export const DISCORD_USER_ID = '835074252981010472';

export const TWITTER_EMBED_POSTS = [
  {
    id: '2077695151963808237',
    handle: 'SentientEco',
    url: 'https://x.com/SentientEco/status/2077695151963808237?WB=COasS4Aa7TvF2X0eL6E&s=20',
    label: '@SentientEco · Post 01',
    fallbackText: 'OfficeQA Challenge podium announcement featuring Sentient Arena.',
  },
  {
    id: '2081741560979620207',
    handle: 'SentientEco',
    url: 'https://x.com/SentientEco/status/2081741560979620207?wN=4SoU3YNM4OeoeDUlVD8&s=20',
    label: '@SentientEco · Post 02',
    fallbackText: 'Sentient Ecosystem spotlight on the OfficeQA Public Challenge.',
  },
  {
    id: '2077755137641349274',
    handle: 'SentientAGI',
    url: 'https://x.com/SentientAGI/status/2077755137641349274?ref_src=twsrc%5Etfw',
    label: '@SentientAGI · Post 03',
    fallbackText: 'Sentient AGI feature post on the OfficeQA Competition results.',
  },
];

export const PROFILE = {
  name: 'MAYANK MAHAUR',
  roles: ['CODER', 'HARDWARE', 'HACK CLUBBER'],
  tagline: 'Building software, custom PCBs, CAD enclosures, firmware, and AI tools.',
  location: 'EARTH // ONLINE',
  email: 'mayankmahaurhere@gmail.com',
  socials: [
    {
      id: 'github',
      label: 'GITHUB',
      handle: 'MAYANK-MAHAUR',
      href: 'https://github.com/MAYANK-MAHAUR/',
    },
    {
      id: 'twitter',
      label: 'TWITTER',
      handle: '@_MAYANKMAHAUR_',
      href: 'https://x.com/_MAYANKMAHAUR_',
    },
    {
      id: 'discord',
      label: 'DISCORD',
      handle: 'um.mayankmahaur',
      href: '#contact',
      copyValue: 'um.mayankmahaur',
    },
    {
      id: 'slack',
      label: 'SLACK',
      handle: 'Hack Club',
      href: 'https://hackclub.enterprise.slack.com/team/U0BNVKGBZJ5',
    },
    {
      id: 'email',
      label: 'EMAIL',
      handle: 'mayankmahaurhere@gmail.com',
      href: 'mailto:mayankmahaurhere@gmail.com',
    },
  ] as SocialLink[],
};

export const SOFTWARE_PROJECTS: SoftwareProject[] = [
  {
    id: 'sw-1',
    index: '01',
    title: 'BYTER',
    summary:
      'CI for bug reports: turns a GitHub issue into executable proof, a sandboxed patch, and a human-approved draft PR.',
    stack: ['Python', 'Next.js', 'Docker'],
    year: '2026',
    link: 'https://github.com/MAYANK-MAHAUR/Byter',
    repo: 'https://github.com/MAYANK-MAHAUR/Byter',
    image:
      'https://raw.githubusercontent.com/MAYANK-MAHAUR/Byter/main/docs/images/byter-live-overview.png',
    badge: 'REPO',
  },
  {
    id: 'sw-2',
    index: '02',
    title: 'SENTIENT_ARENA',
    summary:
      '1st place winner of the Sentient OfficeQA Competition. Grounded multi-document financial reasoning agent across 697 documents.',
    stack: ['Python', 'MCP', 'Agents'],
    year: '2026',
    link: 'https://github.com/MAYANK-MAHAUR/sentient_arena',
    repo: 'https://github.com/MAYANK-MAHAUR/sentient_arena',
    image: 'https://opengraph.githubassets.com/1/MAYANK-MAHAUR/sentient_arena',
    badge: '1ST PLACE',
  },
  {
    id: 'sw-3',
    index: '03',
    title: 'PAYMEMO',
    summary:
      'Private memory layer for every wallet transaction on Morph. Captures encrypted notes, categories, and tax-ready CSV exports via dApp and browser extension.',
    stack: ['Morph', 'dApp', 'Extension'],
    year: '2026',
    link: 'https://github.com/MAYANK-MAHAUR/Paymemo',
    repo: 'https://github.com/MAYANK-MAHAUR/Paymemo',
    image: 'https://opengraph.githubassets.com/1/MAYANK-MAHAUR/Paymemo',
    badge: 'WINNER',
  },
  {
    id: 'sw-4',
    index: '04',
    title: 'TRIPWEAVE',
    summary:
      'Combines flights, trains, buses, hotels, and attractions into complete budget-ranked trip plans before you book.',
    stack: ['Vite', 'JavaScript', 'Maps'],
    year: '2026',
    link: 'https://github.com/MAYANK-MAHAUR/TripWeave',
    repo: 'https://github.com/MAYANK-MAHAUR/TripWeave',
    image:
      'https://raw.githubusercontent.com/MAYANK-MAHAUR/TripWeave/main/docs/images/trip-results.png',
  },
  {
    id: 'sw-5',
    index: '05',
    title: 'GUARDIAN_SENTINEL',
    summary:
      'Multi-stage AI cybersecurity agent combining LLM intent classification with VirusTotal threat intelligence to inspect suspicious URLs and files.',
    stack: ['Python', 'Security', 'VirusTotal'],
    year: '2025',
    link: 'https://github.com/MAYANK-MAHAUR/SAFETY_AGENT',
    repo: 'https://github.com/MAYANK-MAHAUR/SAFETY_AGENT',
    image: 'https://opengraph.githubassets.com/1/MAYANK-MAHAUR/SAFETY_AGENT',
    badge: 'SECURITY',
  },
];

// All Hack Club projects in the compact expandable drawer inside Projects
export const HACKCLUB_PROJECTS: SoftwareProject[] = [
  {
    id: 'hc-1',
    index: 'HC_01',
    title: 'PAWPAD',
    summary:
      'Cat-paw-shaped 4-key mechanical macropad with glowing RGB toe beans and an animated pixel cat on a 0.96" OLED, built for Tailon YSWS.',
    stack: ['KiCad', 'Onshape', 'RP2040', 'CircuitPython'],
    year: '2026',
    link: 'https://github.com/MAYANK-MAHAUR/PawPad',
    repo: 'https://github.com/MAYANK-MAHAUR/PawPad',
    image: 'https://raw.githubusercontent.com/MAYANK-MAHAUR/PawPad/main/assets/images/front-look.png',
    badge: 'TAILON YSWS',
  },
  {
    id: 'hc-2',
    index: 'HC_02',
    title: 'HOW DOES ELECTRICITY WORK?',
    summary:
      'Interactive cartoon explorable showing how electricity actually works without boring circuit math, built for Hack Club Explorables.',
    stack: ['JavaScript', 'HTML', 'Canvas'],
    year: '2026',
    link: 'https://mayank-mahaur.github.io/how-does-electricity-works',
    repo: 'https://github.com/MAYANK-MAHAUR/how-does-electricity-works',
    image:
      'https://raw.githubusercontent.com/MAYANK-MAHAUR/how-does-electricity-works/main/image.png',
    badge: 'EXPLORABLES',
  },
  {
    id: 'hc-3',
    index: 'HC_03',
    title: 'BLUETOOTH_SPLITTER',
    summary:
      'Pocket-sized dual Bluetooth audio splitter: ESP32 grabs A2DP audio, splits into two PCM5102A DACs and two KCX_BT emitters with a 0.96" OLED and battery.',
    stack: ['KiCad', 'Onshape', 'ESP32', 'C++'],
    year: '2026',
    link: 'https://github.com/MAYANK-MAHAUR/bluetooth-splitter',
    repo: 'https://github.com/MAYANK-MAHAUR/bluetooth-splitter',
    image: '/art/bluetooth-splitter-cad.png',
    badge: 'SHIPPED',
  },
];

export const HARDWARE_BUILDS: HardwareBuild[] = [
  {
    id: 'hw-1',
    index: '01',
    title: 'BLUETOOTH_SPLITTER',
    pipeline: 'KICAD → ONSHAPE → C++ FIRMWARE',
    summary:
      'Pocket-sized dual Bluetooth audio splitter: ESP32 grabs A2DP audio, splits into two PCM5102A DACs and two KCX_BT emitters with a 0.96" OLED and battery.',
    tools: ['KiCad', 'Onshape', 'ESP32', 'C++'],
    year: '2026',
    repo: 'https://github.com/MAYANK-MAHAUR/bluetooth-splitter',
    image: 'https://raw.githubusercontent.com/MAYANK-MAHAUR/bluetooth-splitter/main/photos/pcb3d.png',
    badge: 'HACK CLUB · SHIPPED',
  },
  {
    id: 'hw-2',
    index: '02',
    title: 'PAWPAD',
    pipeline: 'KICAD → ONSHAPE → CIRCUITPYTHON',
    summary:
      'Custom 2-layer cat-paw PCB powered by XIAO RP2040, 3D-printed enclosure & keycaps in Onshape, glowing RGB toe beans, and animated OLED cat firmware.',
    tools: ['KiCad', 'Onshape', 'RP2040', 'CircuitPython'],
    year: '2026',
    repo: 'https://github.com/MAYANK-MAHAUR/PawPad',
    image: 'https://raw.githubusercontent.com/MAYANK-MAHAUR/PawPad/main/assets/images/front-look.png',
    badge: 'TAILON YSWS',
  },
];

export const HACKATHON_WINS: HackathonWin[] = [
  {
    id: 'win-1',
    rank: '1ST PLACE',
    event: 'SENTIENT OFFICEQA COMPETITION',
    project: 'SENTIENT_ARENA',
    date: 'JUL 2026',
    org: 'SENTIENT LABS',
    summary:
      'Won 1st place in the public grounded financial reasoning challenge across 697 documents and 94 hard questions.',
    link: 'https://github.com/MAYANK-MAHAUR/sentient_arena',
  },
  {
    id: 'win-2',
    rank: 'TRACK WINNER',
    event: 'MORPH BUILD SPRINT',
    project: 'PAYMEMO',
    date: 'MAY 2026',
    org: 'MORPH',
    summary:
      'Won the Payroll and B2B track with an encrypted private memory layer for wallet transactions (dApp + browser extension, tax-ready CSV export).',
    link: 'https://github.com/MAYANK-MAHAUR/Paymemo',
  },
  {
    id: 'win-3',
    rank: 'BUILT IN 72H',
    event: '#CLAWDKITCHEN HACKATHON',
    project: 'BASETRUST',
    date: 'FEB 2026',
    org: 'BASE',
    summary: 'Shipped non-custodial onchain escrow for autonomous agents with live deployment on Base.',
    link: 'https://base-trust.vercel.app',
  },
];

export const ABOUT = {
  lead: 'HEY!! I am Mayank Mahaur',
  bio: 'Multitasker shipping KiCad PCBs, Onshape CAD enclosures, real-time web tools, and AI agents. Hunting bug bounties and building with Hack Club.',
  extra:
    'I enjoy turning confusing ideas into clean, working builds across code and hardware.',
  facts: [
    { label: 'AGE', value: '16 y/o' },
    { label: 'TECH SINCE', value: '2020' },
    {
      label: 'CURRENTLY',
      value: 'Stuck in matrix, hackclubbing, learning hardware & AI cybersecurity',
    },
  ],
  personality: [
    {
      label: 'FAVORITE THINGS TO DO',
      value:
        'Listening to music, learning new things, explaining topics in a simple way, troubleshooting, and watching anime.',
    },
    {
      label: 'FAVORITE GAMES',
      value:
        'It Takes Two, Subnautica, Among Us, Minecraft, ARK: Survival Evolved, PvP and grinding games (basically open world, world building, zombie, and co-op).',
    },
    {
      label: 'FUN FACT',
      value: 'I love chocolate, hate dark chocolate.',
    },
  ],
};

// Add as many photos as you want: drop files in public/gallery/ and list them here.
// Example: { id: 'g-1', src: '/gallery/01.webp', caption: 'My desk setup' }
export const GALLERY_ITEMS: GalleryItem[] = [];

export const STACK_GROUPS = [
  {
    label: 'CODE',
    items: ['JavaScript', 'Python', 'C / C++', 'SQL'],
  },
  {
    label: 'WEB',
    items: ['Vite', 'Next.js', 'WebGL', 'Tailwind'],
  },
  {
    label: 'AI & INFRA',
    items: ['AI Agents', 'MCP', 'Docker'],
  },
  {
    label: 'HARDWARE',
    items: ['KiCad', 'Onshape CAD', 'CircuitPython', 'ESP32 / RP2040'],
  },
];
