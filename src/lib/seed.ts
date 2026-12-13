import { uid, type Library, type Page, type Programme, type TimelineEntry } from './types';

// Pexels CDN helper — request print-sized crops
const px = (id: number, w: number, h: number) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=${w}&h=${h}`;

export const IMG = {
  celebrate: px(10347862, 1200, 1600), // young players celebrating victory (portrait)
  huddle: px(10347868, 1400, 1000), // team huddle on the pitch
  huddle2: px(10347875, 1400, 1000), // kids huddling before the match
  embrace: px(28448693, 1400, 1000), // teenagers embracing in kits
  vintage1: px(32809836, 1400, 1000), // B&W kids playing in urban street
  vintage2: px(13517359, 1400, 1000), // B&W street football
  vintageField: px(31564496, 1400, 1000), // B&W rustic field at sunrise
  portrait: px(30541842, 900, 1200), // studio portrait, red & white kit
  portraitBw: px(39228798, 900, 1200), // B&W portrait boy in kit
  stadium: px(28827841, 1600, 1100), // empty stadium under floodlights
  stadiumNight: px(35898730, 1600, 1100), // night match, packed stadium
  trophy: px(7005685, 1000, 1300), // golden trophy
  trophyRibbons: px(34412339, 1400, 1000), // trophy with ribbons
  action: px(38225884, 1400, 1000), // player mid-air kick
  skill: px(33691588, 1000, 1300), // balancing ball, artistic
  ballLeaves: px(15632966, 1000, 1300), // well-used ball in leaves
  aerial: px(33210166, 1600, 1100), // aerial view of pitch
  boysKit: px(10347892, 900, 1200), // three boys in kit
  holdingBall: px(17583391, 900, 1200), // boy holding ball, sunny day
  trophies: px(7005503, 1400, 1000), // cabinet of trophies
};

// ─── Timeline entries ────────────────────────────────────────────────────────
// Drawn from the documented history of Little League Football and of
// New Malden Little League itself.

export function seedTimeline(): TimelineEntry[] {
  const entries: Array<[string, string, string, string]> = [
    // ── Origins of Little League Football ────────────────────────────────
    ['1967', 'A Bright Idea', 'Frank Adey asks why the American Little League cannot be adapted to suit children in England, and sets about turning an idea into a rulebook.', IMG.vintageField],
    ['1968', 'The First Little League', 'After an inaugural meeting in the Watliff canteen in February, Morden Little League holds its Grand Opening Day at King George\'s Field, Morden, on 5 October 1968.', IMG.vintage1],
    ['1968', 'The First Goal', 'John O\'Carroll of Watliff Dynamos scores Little League Football\'s first-ever goal. Watliff Dynamos 8, Elm Beetles 4.', IMG.ballLeaves],
    ['1976', 'The FA Cup Replica', 'League President Tom Arnold donates an FA Cup replica to be competed for. Morden beat Raynes Park 2–1 at Sutton United in the first final.', IMG.trophy],
    ['1977', 'Honouring Frank Adey', 'A dinner dance at The Cambridge Rooms, New Malden honours Little League\'s founder. Guest of honour John Pilger writes a full-page article in the Daily Mirror.', IMG.trophies],
    // ── New Malden Little League ─────────────────────────────────────────
    ['1978', 'New Malden Little League Is Founded', 'Bob Goodall sets up the League at Manor Park, New Malden. It has provided organised League and Cup football to boys and girls of all abilities ever since.', IMG.huddle2],
    ['1999', 'A National Role', 'Bob Goodall, the League\'s secretary for many years, becomes Chairman of the National Executive Committee of Little League Football.', IMG.embrace],
    ['2010', 'The Fortnight Parade', 'New Malden Little League takes its place in the New Malden Fortnight Parade — one of the highlights of the local calendar.', IMG.stadium],
    ['2016', 'Bob & Ken Presentation', 'Long-service presentations in May recognise decades of volunteer work behind the Saturday mornings.', IMG.trophyRibbons],
    ['2025', 'The Next Generation', 'The League recruits young referees from the age of 14. No experience is required — just a basic understanding of the rules and confidence in decision making.', IMG.action],
    ['2028', 'Our Golden Jubilee', 'Fifty years of Saturday morning football at Manor Park, and more children playing than ever before.', IMG.celebrate],
  ];
  return entries.map(([year, title, description, image]) => ({ id: uid(), year, title, description, image }));
}

export function seedLibrary(): Library {
  const photos = [
    { id: uid(), src: IMG.celebrate, name: 'Victory celebration', builtin: true },
    { id: uid(), src: IMG.huddle, name: 'Team huddle', builtin: true },
    { id: uid(), src: IMG.huddle2, name: 'Pre-match huddle', builtin: true },
    { id: uid(), src: IMG.embrace, name: 'Kit embrace', builtin: true },
    { id: uid(), src: IMG.vintage1, name: 'Street football, 1984', builtin: true },
    { id: uid(), src: IMG.vintage2, name: 'Back-street kickabout', builtin: true },
    { id: uid(), src: IMG.vintageField, name: 'The old rec at dawn', builtin: true },
    { id: uid(), src: IMG.portrait, name: 'Player portrait', builtin: true },
    { id: uid(), src: IMG.portraitBw, name: 'Archive portrait', builtin: true },
    { id: uid(), src: IMG.stadium, name: 'Floodlit stadium', builtin: true },
    { id: uid(), src: IMG.stadiumNight, name: 'Match night', builtin: true },
    { id: uid(), src: IMG.trophy, name: 'The Golden Cup', builtin: true },
    { id: uid(), src: IMG.trophyRibbons, name: 'Cup with ribbons', builtin: true },
    { id: uid(), src: IMG.action, name: 'Mid-air strike', builtin: true },
    { id: uid(), src: IMG.skill, name: 'Ball control', builtin: true },
    { id: uid(), src: IMG.ballLeaves, name: 'The old ball', builtin: true },
    { id: uid(), src: IMG.aerial, name: 'Aerial — Manor Park', builtin: true },
    { id: uid(), src: IMG.boysKit, name: 'Match day line-up', builtin: true },
    { id: uid(), src: IMG.holdingBall, name: 'Ready for kick-off', builtin: true },
    { id: uid(), src: IMG.trophies, name: 'Trophy cabinet', builtin: true },
  ];
  const stories = [
    {
      id: uid(),
      title: 'Welcome to Our Golden Jubilee',
      builtin: true,
      body: `New Malden Little League has provided organised League and Cup football to boys and girls of all abilities since 1978. Whilst there is a competitive element involved, our objective is to provide an environment where children can enjoy their football and have fun. Emphasis is placed on team spirit and sportsmanship amongst players and parents alike.\n\nThe League is based in Manor Park, New Malden, where games are played on Saturday mornings with 09:30 and 11:45 kick-offs.\n\nIt is a non-profit organisation, run by a committee of past and present parents and other volunteers. Everything we raise goes straight back into football — the hiring of the playing pitches, kit and equipment. Fifty years on, that has not changed.`,
    },
    {
      id: uid(),
      title: 'How the League Works',
      builtin: true,
      body: `Two divisions, one league. The Junior League is 7-a-side and is for children in school years 3, 4 and 5. The Senior League is 11-a-side and is for children in school years 6, 7 and 8. Both leagues are mixed, and anyone can apply to join.\n\nThe season runs from early September to late March and closely follows the school holidays. Teams play each other three times each, and every league ends with both a Cup and a Plate competition.\n\nIn the Senior Division the season is split into two championships — one before Christmas and one after — with play-offs, if required, to determine the overall League Champions.`,
    },
    {
      id: uid(),
      title: 'Safeguarding & Volunteers',
      builtin: true,
      body: `The League has a Child Protection Policy, and all officials, team managers, referees and other volunteers are subject to enhanced disclosure checks.\n\nThe Junior League is refereed by volunteers — often former players gaining Duke of Edinburgh's Award experience — while the Senior League is refereed by two former parents who have both refereed at a higher level. In both leagues, referees must pass a three-match inspection before taking matches unsupervised.\n\nThere is always room for more volunteers.`,
    },
  ];
  return { photos, stories, timeline: seedTimeline() };
}

// ─── Demo programme ──────────────────────────────────────────────────────────
// "50th Anniversary Programme" for New Malden Little League Football.

export function seedProgramme(): Programme {
  const timeline = seedTimeline();
  const now = Date.now();

  const pages: Page[] = [
    // ── 1 · Cover ──────────────────────────────────────────────────────────
    {
      id: uid(),
      layoutId: 'cover',
      pageType: 'cover',
      background: '#12304f',
      blocks: [
        {
          id: uid(), type: 'image', slotId: 'bg', accent: '#c9a227',
          data: { src: IMG.celebrate, caption: '', fit: 'cover', zoom: 1, posX: 50, posY: 38 },
        },
        {
          id: uid(), type: 'crest', slotId: 'crest', accent: '#c9a227',
          data: { variant: 'full', showBand: true, size: 122, name: '', caption: '' },
        },
        {
          id: uid(), type: 'text', slotId: 'title', accent: '#c9a227',
          data: {
            heading: '50th Anniversary Programme',
            subheading: 'New Malden Little League Football · 1978 – 2028',
            body: 'Manor Park Recreation Ground, New Malden · Community football for 7–13 year olds since 1978',
            align: 'center', headingSize: 46, bodySize: 13,
          },
        },
      ],
    },

    // ── 2 · Welcome (magazine feature) ─────────────────────────────────────
    {
      id: uid(),
      layoutId: 'magazine',
      pageType: 'normal',
      background: '#ffffff',
      blocks: [
        {
          id: uid(), type: 'text', slotId: 'title', accent: '#c9a227',
          data: {
            heading: 'Welcome to Our Golden Jubilee',
            subheading: 'Fifty seasons of Saturday mornings at Manor Park',
            body: '',
            align: 'left', headingSize: 38, bodySize: 13,
          },
        },
        {
          id: uid(), type: 'image', slotId: 'img', accent: '#c9a227',
          data: { src: IMG.huddle2, caption: 'Junior Division football on the front pitches at Manor Park, New Malden.', fit: 'cover', zoom: 1, posX: 50, posY: 50 },
        },
        {
          id: uid(), type: 'text', slotId: 'text', accent: '#c9a227',
          data: {
            heading: '',
            subheading: '',
            body: `New Malden Little League has provided organised League and Cup football to boys and girls of all abilities since 1978. Whilst there is a competitive element involved, our objective is to provide an environment where children can enjoy their football and have fun. Emphasis is placed on team spirit and sportsmanship amongst players and parents alike.\n\nThe League is based in Manor Park, New Malden, where games are played on Saturday mornings with 09:30 and 11:45 kick-offs.\n\nIt is a non-profit organisation, run by a committee made up of past and present parents and other volunteers. Everything we raise goes straight back into football — the hiring of the playing pitches, kit and equipment. Fifty years on, that has not changed.\n\n— The League Committee`,
            align: 'left', headingSize: 34, bodySize: 13,
          },
        },
      ],
    },

    // ── 3 · Timeline — origins ─────────────────────────────────────────────
    {
      id: uid(),
      layoutId: 'timeline',
      pageType: 'normal',
      background: '#faf6ec',
      blocks: [
        {
          id: uid(), type: 'timeline', slotId: 'main', accent: '#12304f',
          data: { title: 'Where It All Began', entries: timeline.slice(0, 5) },
        },
      ],
    },

    // ── 4 · How the League works ───────────────────────────────────────────
    {
      id: uid(),
      layoutId: 'img-left',
      pageType: 'normal',
      background: '#ffffff',
      blocks: [
        {
          id: uid(), type: 'image', slotId: 'img', accent: '#1f6f43',
          data: { src: IMG.aerial, caption: 'Manor Park Recreation Ground, Malden Road — home of the League since 1978.', fit: 'cover', zoom: 1, posX: 50, posY: 50 },
        },
        {
          id: uid(), type: 'text', slotId: 'text', accent: '#1f6f43',
          data: {
            heading: 'How the League Works',
            subheading: 'Two divisions · One league',
            body: `The Junior League is 7-a-side and is for children in school years 3, 4 and 5 (ages 7, 8 and 9). The Senior League is 11-a-side and is for children in school years 6, 7 and 8 (ages 10, 11 and 12). Both leagues are mixed, and anyone can apply to join.\n\nThe season runs from early September to late March and closely follows the school holidays. Teams play each other three times each, though this can vary with league size, and every league ends with both a Cup and a Plate competition.\n\nIn the Senior Division the season is split into two championships — one before Christmas and one after — with play-offs, if required, to determine the overall League Champions.\n\nOur annual fee of £50 per child is all-inclusive. There is a sibling discount of 33% for a first sibling, 50% for a second and 67% for a third or more, and a 50% discount for volunteers assisting with the committee or with team management and coaching.`,
            align: 'left', headingSize: 32, bodySize: 12.5,
          },
        },
      ],
    },

    // ── 5 · From the archive ───────────────────────────────────────────────
    {
      id: uid(),
      layoutId: 'img-right',
      pageType: 'normal',
      background: '#faf6ec',
      blocks: [
        {
          id: uid(), type: 'text', slotId: 'text', accent: '#9b2226',
          data: {
            heading: 'From the Archive',
            subheading: 'The original 1978 programme',
            body: `Before there were matchday apps and group chats, there was a printed team sheet and a cup of tea at the pavilion.\n\nOur archive holds the original New Malden Little League programme of 1978, alongside season after season of trophy presentation photographs, team pictures and match records. It is the material this anniversary programme has been drawn from, and the earliest printed record of the League.\n\nIf you have photographs, programmes or stories from your family's time at Manor Park, we would love to hear from you. Everything we gather helps build the record of fifty seasons of Saturday mornings.`,
            align: 'left', headingSize: 34, bodySize: 13,
          },
        },
        {
          id: uid(), type: 'archive', slotId: 'img', accent: '#9b2226',
          data: {
            year: '1978',
            title: 'The First Programme',
            description: 'The original programme from our founding season, kept in the League archive and reproduced here by kind permission of the New Malden Little League collection.',
            image: IMG.vintage2,
          },
        },
      ],
    },

    // ── 6 · Timeline — New Malden ──────────────────────────────────────────
    {
      id: uid(),
      layoutId: 'timeline',
      pageType: 'normal',
      background: '#12304f',
      blocks: [
        {
          id: uid(), type: 'timeline', slotId: 'main', accent: '#c9a227',
          data: { title: 'New Malden, 1978 – 2028', entries: timeline.slice(5) },
        },
      ],
    },

    // ── 7 · The League today (profile + quote) ─────────────────────────────
    {
      id: uid(),
      layoutId: '2col',
      pageType: 'normal',
      background: '#ffffff',
      blocks: [
        {
          id: uid(), type: 'profile', slotId: 'a', accent: '#12304f',
          data: {
            photo: IMG.aerial,
            name: 'New Malden Little League',
            team: 'Manor Park, New Malden',
            years: 'Founded 1978',
            position: 'Surrey FA affiliated',
            number: '50',
            bio: 'Founded in 1978 by Bob Goodall, the League has provided organised League and Cup football to boys and girls of all abilities ever since. It is run by a committee of past and present parents and volunteers, and plays its football on the front pitches at Manor Park under the watchful eye of Cesare “Chas” Sammarco.',
          },
        },
        {
          id: uid(), type: 'quote', slotId: 'b', accent: '#c9a227',
          data: {
            text: 'Little League is all about recreational football, and that must be preserved at all costs.',
            attribution: 'Martin Pettingell, President of Little League Football 1994 – 2002',
          },
        },
      ],
    },

    // ── 8 · Senior Division ────────────────────────────────────────────────
    {
      id: uid(),
      layoutId: '2col',
      pageType: 'normal',
      background: '#faf6ec',
      blocks: [
        {
          id: uid(), type: 'team', slotId: 'a', accent: '#1f6f43',
          data: {
            photo: IMG.boysKit,
            season: 'Senior Division',
            manager: 'Cesare “Chas” Sammarco',
            players: [
              'Tigers — Michael Atwood',
              'Golds — Will Brackley',
              'Lions — Simon Bell',
              'Monarchs — Ganesh Sathyamoorthy',
              'Redskins — Adam Stevens',
              'Raiders — Maroon & black',
              'Jaguars — Light blue & navy',
            ],
          },
        },
        {
          id: uid(), type: 'text', slotId: 'b', accent: '#1f6f43',
          data: {
            heading: 'Senior Division',
            subheading: '11-a-side · School years 6, 7 & 8',
            body: `Our Senior League is 11-a-side football for children in school years 6, 7 and 8, played every Saturday morning of the season.\n\nTeams are named and kitted out in their own colours: Tigers in orange and black, Golds in gold and black, Lions in green and black, Monarchs in dark blue, Redskins in red, Raiders in maroon and Jaguars in light blue.\n\nEvery team plays each other three times across the season, which splits into a first championship before Christmas and a second after it. Play-offs, if required, decide the overall League Champions.\n\nEvery season ends with a Cup and a Plate competition, and with the trophy presentation that has been photographed every year since the League began.`,
            align: 'left', headingSize: 32, bodySize: 12.5,
          },
        },
      ],
    },

    // ── 9 · Junior Division ────────────────────────────────────────────────
    {
      id: uid(),
      layoutId: '2col',
      pageType: 'normal',
      background: '#ffffff',
      blocks: [
        {
          id: uid(), type: 'text', slotId: 'a', accent: '#c9a227',
          data: {
            heading: 'Junior Division',
            subheading: '7-a-side · School years 3, 4 & 5',
            body: `The Junior League is where most of our families begin. It is 7-a-side football for children in school years 3, 4 and 5, refereed by volunteers — often former players gaining Duke of Edinburgh's Award experience.\n\nThe Junior Division has been home to some memorable teams down the years. Our current line-up:\n\nRangers · Rovers · Eagles · Dodgers\nDynamos · Beasties · Mosquitos · Panthers\n\nPlayers already in the Junior League have priority when moving up to the Senior League. Trials are held each spring to fill the remaining places, and a waiting list operates thereafter.`,
            align: 'left', headingSize: 32, bodySize: 12.5,
          },
        },
        {
          id: uid(), type: 'team', slotId: 'b', accent: '#c9a227',
          data: {
            photo: IMG.holdingBall,
            season: 'Junior Division',
            manager: 'Volunteer managers',
            players: [
              'Rangers',
              'Rovers',
              'Eagles',
              'Dodgers',
              'Dynamos',
              'Beasties',
              'Mosquitos',
              'Panthers',
            ],
          },
        },
      ],
    },

    // ── 10 · Safeguarding (magazine) ───────────────────────────────────────
    {
      id: uid(),
      layoutId: 'magazine',
      pageType: 'normal',
      background: '#ffffff',
      blocks: [
        {
          id: uid(), type: 'text', slotId: 'title', accent: '#12304f',
          data: {
            heading: 'Safeguarding & Volunteers',
            subheading: 'The people behind every Saturday morning',
            body: '',
            align: 'left', headingSize: 36, bodySize: 13,
          },
        },
        {
          id: uid(), type: 'image', slotId: 'img', accent: '#12304f',
          data: { src: IMG.embrace, caption: 'Team spirit and sportsmanship, on and off the pitch.', fit: 'cover', zoom: 1, posX: 50, posY: 50 },
        },
        {
          id: uid(), type: 'text', slotId: 'text', accent: '#12304f',
          data: {
            heading: '',
            subheading: '',
            body: `The League has a Child Protection Policy, and all officials, team managers, referees and other volunteers are subject to enhanced disclosure checks. Our dedicated welfare officer is Martin Clark.\n\nThe Junior League is refereed by volunteers — often former players gaining Duke of Edinburgh's Award experience — while the Senior League is refereed by two former parents who have both refereed at a higher level. In both leagues, referees must pass a three-match inspection before taking matches unsupervised, and all unsupervised referees are paid a nominal fee to cover their time and travel.\n\nThere is always room for more volunteers, and the League is recruiting young referees from the age of 14. No refereeing experience is required — candidates need a basic understanding of the rules and confidence in decision making.`,
            align: 'left', headingSize: 34, bodySize: 13,
          },
        },
      ],
    },

    // ── 11 · Support the League ────────────────────────────────────────────
    {
      id: uid(),
      layoutId: '1col',
      pageType: 'normal',
      background: '#faf6ec',
      blocks: [
        {
          id: uid(), type: 'text', slotId: 'main', accent: '#c9a227',
          data: {
            heading: 'Support the League',
            subheading: 'Every penny goes back into football',
            body: `New Malden Little League is a non-profit organisation. Any money received from donations, sponsorship and fundraising is used to pay for the hiring of the playing pitches and for kit and equipment.\n\nIf you or your business would like to sponsor a team, we would be very glad to hear from you. Sponsorship pays for shirts, balls and goals — and it is one of the reasons a Saturday morning at Manor Park still costs £50 for a whole season.\n\nVolunteers are just as valuable as donations. Managers, referees, linesmen, committee members and the people who put the nets up in the rain have kept this League going since 1978. If you would like to help, speak to any member of the committee at Manor Park.`,
            align: 'left', headingSize: 40, bodySize: 14,
          },
        },
      ],
    },

    // ── 12 · Our partners ──────────────────────────────────────────────────
    {
      id: uid(),
      layoutId: '3col',
      pageType: 'normal',
      background: '#ffffff',
      blocks: [
        {
          id: uid(), type: 'sponsor', slotId: 'a', accent: '#c9a227',
          data: {
            logo: '', name: 'Surrey FA', tier: 'partner',
            description: 'The League is affiliated to the Surrey Football Association, our governing body for grassroots football in the county.',
          },
        },
        {
          id: uid(), type: 'sponsor', slotId: 'b', accent: '#12304f',
          data: {
            logo: '', name: 'Kingston Council', tier: 'partner',
            description: 'Manor Park Recreation Ground, Malden Road, New Malden is a Kingston Council park, and the parks team keep our pitches playable all season.',
          },
        },
        {
          id: uid(), type: 'sponsor', slotId: 'c', accent: '#1f6f43',
          data: {
            logo: '', name: 'Friends of Manor Park', tier: 'partner',
            description: 'The Friends of Manor Park support the park and the community activities held in it, including our Saturday morning football.',
          },
        },
      ],
    },

    // ── 13 · Back cover ────────────────────────────────────────────────────
    {
      id: uid(),
      layoutId: 'cover',
      pageType: 'back',
      background: '#12304f',
      blocks: [
        {
          id: uid(), type: 'image', slotId: 'bg', accent: '#c9a227',
          data: { src: IMG.stadiumNight, caption: '', fit: 'cover', zoom: 1, posX: 50, posY: 50 },
        },
        {
          id: uid(), type: 'crest', slotId: 'crest', accent: '#c9a227',
          data: { variant: 'light', showBand: true, size: 112, name: '', caption: '' },
        },
        {
          id: uid(), type: 'text', slotId: 'title', accent: '#c9a227',
          data: {
            heading: "Here's to the Next Fifty Years",
            subheading: 'New Malden Little League Football',
            body: 'Manor Park Recreation Ground, Malden Road, New Malden, Kingston upon Thames KT3 6AU · Affiliated to the Surrey FA',
            align: 'center', headingSize: 38, bodySize: 12,
          },
        },
      ],
    },
  ];

  return {
    id: uid(),
    title: '50th Anniversary Programme',
    clubName: 'New Malden Little League Football',
    pages,
    createdAt: now,
    updatedAt: now,
  };
}

export function blankProgramme(): Programme {
  const now = Date.now();
  const cover: Page = {
    id: uid(),
    layoutId: 'cover',
    pageType: 'cover',
    background: '#12304f',
    blocks: [
      { id: uid(), type: 'image', slotId: 'bg', accent: '#c9a227', data: { src: '', caption: '', fit: 'cover', zoom: 1, posX: 50, posY: 50 } },
      { id: uid(), type: 'crest', slotId: 'crest', accent: '#c9a227', data: { variant: 'full', showBand: true, size: 110, name: '', caption: '' } },
      { id: uid(), type: 'text', slotId: 'title', accent: '#c9a227', data: { heading: 'Anniversary Programme', subheading: 'Club Name · Year', body: 'Commemorative Programme', align: 'center', headingSize: 52, bodySize: 15 } },
    ],
  };
  const page: Page = { id: uid(), layoutId: '1col', pageType: 'normal', background: '#ffffff', blocks: [] };
  return { id: uid(), title: 'Untitled Programme', clubName: 'My Football Club', pages: [cover, page], createdAt: now, updatedAt: now };
}
