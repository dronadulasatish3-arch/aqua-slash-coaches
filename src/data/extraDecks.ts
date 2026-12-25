import { CommunitySlide } from '../types';

export interface RescueCase {
  number: number;
  place: string;
  date: string;
  summary: string;
}

export const WHY_AQUA_SLASH_SLIDES: CommunitySlide[] = [
  {
    id: 'why-01',
    src: './slides/why/slide-01.jpg',
    group: 'Why Aqua Slash',
    title: 'Why Aqua Slash? — Connecting Academies & Communities',
    caption: '7+ Residential Communities · 150+ Students in Hyderabad — building a connected swimming ecosystem.',
  },
  {
    id: 'why-02',
    src: './slides/why/slide-02.jpg',
    group: 'Why Aqua Slash',
    title: 'More Students for Your Academy',
    caption: 'Clear pathway: Aqua Slash Communities → Aqua Slash → Students → Academy Training.',
  },
  {
    id: 'why-03',
    src: './slides/why/slide-03.jpg',
    group: 'Why Aqua Slash',
    title: 'Flexible Coaching Team Support',
    caption: 'Extra swimming coaches for academy rush hours, weekends, and summer camps.',
  },
  {
    id: 'why-04',
    src: './slides/why/slide-04.jpg',
    group: 'Why Aqua Slash',
    title: 'Three Benefits of Collaboration',
    caption: 'Shared value model across Students, Coaches, and Academy Visibility.',
  },
  {
    id: 'why-05',
    src: './slides/why/slide-05.jpg',
    group: 'Why Aqua Slash',
    title: 'Academy Collaboration Proposal',
    caption: 'Aqua Slash × Academy partnership bringing communities, coaching support, visibility & Swim Book web.',
  },
  {
    id: 'why-06',
    src: './slides/why/slide-06.jpg',
    group: 'Why Aqua Slash',
    title: 'Our Network & Operations',
    caption: 'Aqua Slash Communities + Hyderabad Pool Maintenance Team + Swim Book Web platform.',
  },
  {
    id: 'why-07',
    src: './slides/why/slide-07.jpg',
    group: 'Why Aqua Slash',
    title: 'Community Pool to Academy Pool Pathway',
    caption: 'Small residential pools build basics & confidence; full-length academy pools build stamina & lap speed.',
  },
];

export const RESCUE_AWARENESS_POSTER = {
  src: './slides/rescue/poster.jpg',
  title: 'Swimming Pool Drowning (2022–2026) — Rescue Awareness',
  subtitle: 'Reported drowning cases and key safety failures across residential communities and academies in India.',
};

export const RESCUE_CASES: RescueCase[] = [
  {
    number: 1,
    place: 'Prestige Lakeside Habitat – Bengaluru',
    date: '28 Dec 2023',
    summary: '9-year-old girl died; Karnataka High Court noted no lifeguard was appointed and no safety measures existed around the pool.',
  },
  {
    number: 2,
    place: 'MNC Swimming Academy – Bengaluru',
    date: '30 Jan 2023',
    summary: 'Two 13-year-old boys drowned; coach had left the pool area with no divider between shallow and deep sections (commercial academy).',
  },
  {
    number: 3,
    place: 'Vertex Premio / Vertex Prime – Hyderabad',
    date: '4 Jan 2026',
    summary: '3-year-old boy wandered to the pool; investigating officer reported only a chain instead of proper fencing and a dedicated gate.',
  },
  {
    number: 4,
    place: 'Hallmark Tranquil Apartments – Hyderabad',
    date: '4 Jul 2023',
    summary: '5-year-old boy slipped into the third-floor community pool while playing and later died at the hospital.',
  },
  {
    number: 5,
    place: 'Jains Ashraya Apartments – Chennai',
    date: '9 May 2022',
    summary: '4-year-old boy accessed a refilled pool through a reported gap in the barricade while playing with other children.',
  },
  {
    number: 6,
    place: 'Shilpan Onyx – Rajkot',
    date: '16 Jun 2024',
    summary: 'Two 3-year-old girls drowned; a resident claimed the glass pool railing was only about two feet high.',
  },
  {
    number: 7,
    place: 'BPTP Park Serene – Gurugram',
    date: '24 Jul 2024',
    summary: '5-year-old boy moved from the 1.5-ft kids pool into the adjoining 4-ft adult pool; reports alleged supervision failed.',
  },
];

export const NAVY_AQUA_GROUPS = [
  'ICFAI University',
  'Bloomfield Tellapur',
  'Urban Trilla',
  'Lanco Hills',
  'DSA Karimnagar',
] as const;

export const NAVY_AQUA_SLIDES: CommunitySlide[] = [
  {
    id: 'na-01',
    src: './slides/navy/slide-01.jpg',
    group: 'ICFAI University',
    title: 'ICFAI University, Donthanapally — Campus Showcase',
    caption: 'University campus maintained with Navya Aqua pool support in Hyderabad.',
  },
  {
    id: 'na-02',
    src: './slides/navy/slide-02.jpg',
    group: 'ICFAI University',
    title: 'ICFAI University — Swimming Facility',
    caption: 'Full-size outdoor university swimming pool facility, Hyderabad, India.',
  },
  {
    id: 'na-03',
    src: './slides/navy/slide-03.jpg',
    group: 'Bloomfield Tellapur',
    title: 'Bloomfield Tellapur, Vasudeva — Residential Project',
    caption: 'Premium residential community supported by Navya Aqua maintenance.',
  },
  {
    id: 'na-04',
    src: './slides/navy/slide-04.jpg',
    group: 'Bloomfield Tellapur',
    title: 'Bloomfield Tellapur — Swimming Pool Amenity',
    caption: 'Clean, well-maintained residential pool and kids zone.',
  },
  {
    id: 'na-05',
    src: './slides/navy/slide-05.jpg',
    group: 'Urban Trilla',
    title: 'Urban Trilla Farms and Villas — Property Showcase',
    caption: 'Scenic farms and villa property with aquatic facility operations.',
  },
  {
    id: 'na-06',
    src: './slides/navy/slide-06.jpg',
    group: 'Urban Trilla',
    title: 'Urban Trilla — Swimming Facility Views',
    caption: 'Architectural outdoor swimming pool maintained for year-round clarity.',
  },
  {
    id: 'na-07',
    src: './slides/navy/slide-07.jpg',
    group: 'Lanco Hills',
    title: 'Lanco Hills — Residential Complex',
    caption: 'Landmark high-rise residential township in Hyderabad.',
  },
  {
    id: 'na-08',
    src: './slides/navy/slide-08.jpg',
    group: 'Lanco Hills',
    title: 'Lanco Hills — Indoor & Outdoor Pools',
    caption: 'Indoor temperature-friendly & outdoor lap pool facilities.',
  },
  {
    id: 'na-09',
    src: './slides/navy/slide-09.jpg',
    group: 'DSA Karimnagar',
    title: 'District Sports Authority (DSA) Karimnagar',
    caption: 'District stadium sports facility showcasing multi-site operational reach.',
  },
];
