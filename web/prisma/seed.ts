import "dotenv/config";
import { PrismaClient, Role, SpaceVisibility, EventFormat, RegistrationStatus } from "../src/generated/prisma/client";
import { PrismaLibSql } from "@prisma/adapter-libsql";

const adapter = new PrismaLibSql({ url: process.env.DATABASE_URL ?? "file:./dev.db" });
const db = new PrismaClient({ adapter });

const FUNCTIONS = ["CEO", "CFO", "CIO", "CHRO", "CMO", "COO"] as const;
const REGIONS = ["Nordics", "DACH", "UK & Ireland", "Benelux", "Southern Europe"] as const;
const INDUSTRIES = ["Retail", "Financial Services", "Manufacturing", "Healthcare", "Technology", "Energy"] as const;
const TIERS = ["Full member", "Corporate member", "Alumni"] as const;

const EXPERTISE_POOL = [
  "AI governance", "digital transformation", "M&A integration", "cybersecurity",
  "talent strategy", "ESG reporting", "supply chain resilience", "cloud migration",
  "pricing strategy", "board relations", "crisis management", "data platforms",
];

const CHALLENGE_POOL = [
  "scaling AI pilots into production",
  "building a data-driven finance function",
  "retaining senior talent in a hybrid world",
  "consolidating ERP systems post-acquisition",
  "defending budget in a downturn",
  "standing up a first-party data strategy",
];

const FIRST_NAMES = [
  "Astrid", "Lars", "Freja", "Magnus", "Ingrid", "Erik", "Nora", "Bjorn",
  "Sofia", "Henrik", "Elin", "Anders", "Karin", "Nils", "Maja", "Oskar",
  "Liv", "Gustav", "Sanna", "Viktor", "Petra", "Johan", "Alma", "Emil",
];
const LAST_NAMES = [
  "Berg", "Lindqvist", "Nilsson", "Hansen", "Andersen", "Svensson", "Karlsson",
  "Larsen", "Pedersen", "Johansson", "Olsen", "Eriksson", "Nielsen", "Holm",
];

const COMPANIES = [
  "Nordvik Group", "Heltek Industries", "Baltic Retail Co", "Fjord Energy",
  "Meridian Health", "Aurora Financial", "Kessler Manufacturing", "Cobalt Cloud",
  "Solvent Partners", "Northwind Logistics", "Brightpath Insurance", "Vantage Tech",
];

function pick<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}
function pickN<T>(arr: readonly T[], n: number): T[] {
  const shuffled = [...arr].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, n);
}

async function main() {
  console.log("Seeding CXO Network beta data...");

  await db.pollResponse.deleteMany();
  await db.poll.deleteMany();
  await db.libraryItem.deleteMany();
  await db.collection.deleteMany();
  await db.meetingRequest.deleteMany();
  await db.notification.deleteMany();
  await db.registration.deleteMany();
  await db.post.deleteMany();
  await db.event.deleteMany();
  await db.spaceMembership.deleteMany();
  await db.space.deleteMany();
  await db.session.deleteMany();
  await db.member.deleteMany();
  await db.segment.deleteMany();

  // --- Segments (the backbone) ---
  const functionSegments = await Promise.all(
    FUNCTIONS.map((f) => db.segment.create({ data: { name: f, kind: "function", description: `${f}s across the network` } }))
  );
  const regionSegments = await Promise.all(
    REGIONS.map((r) => db.segment.create({ data: { name: r, kind: "region", description: `Members based in ${r}` } }))
  );
  const industrySegments = await Promise.all(
    INDUSTRIES.map((i) => db.segment.create({ data: { name: i, kind: "industry", description: `${i} sector members` } }))
  );
  const tierSegments = await Promise.all(
    TIERS.map((t) => db.segment.create({ data: { name: t, kind: "tier", description: `${t} tier` } }))
  );

  // --- Spaces ---
  const spaceDefs = [
    { name: "CIO Circle", slug: "cio-circle", description: "A private space for Chief Information Officers to trade notes on technology strategy.", coverColor: "#2d4356" },
    { name: "CFO Roundtable", slug: "cfo-roundtable", description: "Finance leaders discussing capital allocation, reporting, and the CFO agenda.", coverColor: "#3a3d5c" },
    { name: "Nordic Chapter", slug: "nordic-chapter", description: "Regional chapter for members based in the Nordics.", coverColor: "#1f4b3f" },
    { name: "AI Working Group", slug: "ai-working-group", description: "A working group on applied AI governance and adoption.", coverColor: "#4b3226" },
    { name: "People & Culture Circle", slug: "people-culture-circle", description: "CHROs and people leaders sharing talent strategy playbooks.", coverColor: "#5c2d4a" },
  ];
  const spaces = await Promise.all(
    spaceDefs.map((s) => db.space.create({ data: { ...s, visibility: SpaceVisibility.CLOSED } }))
  );

  // --- Members ---
  const members = [];
  for (let i = 0; i < 36; i++) {
    const first = FIRST_NAMES[i % FIRST_NAMES.length];
    const last = pick(LAST_NAMES);
    const fn = pick(FUNCTIONS);
    const region = pick(REGIONS);
    const industry = pick(INDUSTRIES);
    const tier = pick(TIERS);
    const company = pick(COMPANIES);
    const name = `${first} ${last}`;
    const email = `${first}.${last}.${i}@example-cxo.net`.toLowerCase();

    const member = await db.member.create({
      data: {
        name,
        email,
        title: `${fn === "CEO" ? "Chief Executive Officer" : fn === "CFO" ? "Chief Financial Officer" : fn === "CIO" ? "Chief Information Officer" : fn === "CHRO" ? "Chief Human Resources Officer" : fn === "CMO" ? "Chief Marketing Officer" : "Chief Operating Officer"}`,
        company,
        companySize: pick(["500-1,000", "1,000-5,000", "5,000-10,000", "10,000+"]),
        industry,
        location: `${region}`,
        languages: pickN(["English", "Swedish", "Danish", "Norwegian", "German", "Dutch"], 2).join(", "),
        functionalArea: fn,
        careerHighlights: `Led ${pick(["a global restructuring", "an IPO", "a digital transformation", "a major M&A integration"])} at a previous company.`,
        boardRoles: Math.random() > 0.6 ? `Board member, ${pick(COMPANIES)}` : null,
        previousCompanies: pick(COMPANIES),
        expertiseTags: pickN(EXPERTISE_POOL, 3).join(", "),
        industriesKnown: pickN(INDUSTRIES, 2).join(", "),
        learningInterests: pickN(EXPERTISE_POOL, 2).join(", "),
        currentChallenges: pick(CHALLENGE_POOL),
        hobbies: pick(["sailing", "alpine skiing", "chess", "marathon running", "wine collecting", "golf", "cycling"]),
        openToMentoring: Math.random() > 0.4,
        openToSpeaking: Math.random() > 0.5,
        openToIntros: Math.random() > 0.15,
        openToBenchmarking: Math.random() > 0.5,
        role: i === 0 ? Role.ADMIN : i < 3 ? Role.MODERATOR : i < 6 ? Role.HOST : Role.MEMBER,
        tier,
        isStaged: i > 30, // most already activated, a few still staged (pre-launch)
        activatedAt: i > 30 ? null : new Date(Date.now() - Math.random() * 1000 * 60 * 60 * 24 * 60),
        profileCompletion: i > 30 ? 80 : Math.floor(85 + Math.random() * 15),
        digestFrequency: pick(["weekly", "daily", "off"]),
        segments: {
          connect: [
            { id: functionSegments.find((s) => s.name === fn)!.id },
            { id: regionSegments.find((s) => s.name === region)!.id },
            { id: industrySegments.find((s) => s.name === industry)!.id },
            { id: tierSegments.find((s) => s.name === tier)!.id },
          ],
        },
      },
    });
    members.push(member);
  }

  // Seed one very complete demo member you can log in as, matching first admin narrative
  const you = await db.member.create({
    data: {
      name: "Alex Reyes",
      email: "alex.reyes@example-cxo.net",
      title: "Chief Financial Officer",
      company: "Vantage Tech",
      companySize: "5,000-10,000",
      industry: "Technology",
      location: "Nordics",
      languages: "English, Swedish",
      functionalArea: "CFO",
      careerHighlights: "Led the finance function through a successful IPO and two bolt-on acquisitions.",
      boardRoles: "Board member, Northwind Logistics",
      previousCompanies: "Aurora Financial",
      expertiseTags: "AI governance, pricing strategy, board relations",
      industriesKnown: "Technology, Financial Services",
      learningInterests: "AI governance, cybersecurity",
      currentChallenges: "building a data-driven finance function",
      hobbies: "sailing, wine collecting",
      openToMentoring: true,
      openToSpeaking: true,
      openToIntros: true,
      openToBenchmarking: true,
      role: Role.MEMBER,
      tier: "Full member",
      isStaged: false,
      activatedAt: new Date(),
      profileCompletion: 95,
      segments: {
        connect: [
          { id: functionSegments.find((s) => s.name === "CFO")!.id },
          { id: regionSegments.find((s) => s.name === "Nordics")!.id },
          { id: industrySegments.find((s) => s.name === "Technology")!.id },
          { id: tierSegments.find((s) => s.name === "Full member")!.id },
        ],
      },
    },
  });
  members.push(you);

  // --- Space memberships ---
  for (const space of spaces) {
    const roster = pickN(members, 10 + Math.floor(Math.random() * 8));
    for (const m of roster) {
      await db.spaceMembership.create({
        data: { spaceId: space.id, memberId: m.id, role: m.role === Role.ADMIN ? Role.ADMIN : Role.MEMBER },
      }).catch(() => {});
    }
  }
  // make sure "you" is in a few spaces
  for (const space of [spaces[0], spaces[2], spaces[3]]) {
    await db.spaceMembership.upsert({
      where: { spaceId_memberId: { spaceId: space.id, memberId: you.id } },
      update: {},
      create: { spaceId: space.id, memberId: you.id, role: Role.MEMBER },
    });
  }

  // --- Events ---
  const eventDefs = [
    {
      title: "AI Governance: From Pilot to Production",
      description: "A closed-door session on operationalizing AI governance frameworks, with case studies from members who've been through it.",
      format: EventFormat.VIRTUAL,
      topic: "AI governance",
      region: "Global",
      daysFromNow: 4,
      capacity: 60,
      space: spaces[3],
      segmentNames: ["CIO", "CFO", "Technology"],
    },
    {
      title: "Nordic Chapter Spring Dinner",
      description: "An in-person dinner for Nordic-based members, hosted at a private dining room in Stockholm.",
      format: EventFormat.IN_PERSON,
      topic: "Networking",
      region: "Nordics",
      location: "Stockholm, Sweden",
      daysFromNow: 9,
      capacity: 24,
      space: spaces[2],
      segmentNames: ["Nordics"],
    },
    {
      title: "CFO Roundtable: Defending Budget in a Downturn",
      description: "Peer discussion on capital allocation discipline when growth slows.",
      format: EventFormat.HYBRID,
      topic: "Finance strategy",
      region: "Global",
      location: "London, UK",
      daysFromNow: 14,
      capacity: 40,
      space: spaces[1],
      segmentNames: ["CFO"],
    },
    {
      title: "People & Culture Circle: Retaining Senior Talent",
      description: "CHROs share what's actually working to retain senior leaders in a hybrid world.",
      format: EventFormat.VIRTUAL,
      topic: "Talent strategy",
      region: "Global",
      daysFromNow: 21,
      capacity: 50,
      space: spaces[4],
      segmentNames: ["CHRO"],
    },
    {
      title: "Annual CXO Summit",
      description: "The flagship in-person gathering of the full network, across all functions and regions.",
      format: EventFormat.IN_PERSON,
      topic: "Flagship",
      region: "Global",
      location: "Copenhagen, Denmark",
      daysFromNow: 45,
      capacity: 300,
      space: null,
      segmentNames: [],
    },
    {
      title: "CIO Circle: Cloud Migration War Stories",
      description: "A frank conversation about what goes wrong in cloud migrations — and how to avoid it.",
      format: EventFormat.VIRTUAL,
      topic: "Cloud migration",
      region: "Global",
      daysFromNow: -10,
      capacity: 45,
      space: spaces[0],
      segmentNames: ["CIO"],
    },
    {
      title: "Benchmarking Breakfast: IT Budgets in 2026",
      description: "A small-group breakfast comparing notes on IT budget allocation as a share of revenue.",
      format: EventFormat.IN_PERSON,
      topic: "Benchmarking",
      region: "DACH",
      location: "Berlin, Germany",
      daysFromNow: -3,
      capacity: 20,
      space: spaces[0],
      segmentNames: ["CIO", "DACH"],
    },
  ];

  const allSegments = [...functionSegments, ...regionSegments, ...industrySegments, ...tierSegments];
  const events = [];
  for (const def of eventDefs) {
    const startsAt = new Date(Date.now() + def.daysFromNow * 24 * 60 * 60 * 1000);
    const endsAt = new Date(startsAt.getTime() + 90 * 60 * 1000);
    const segmentIds = def.segmentNames
      .map((n) => allSegments.find((s) => s.name === n)?.id)
      .filter(Boolean) as string[];

    const event = await db.event.create({
      data: {
        title: def.title,
        description: def.description,
        format: def.format,
        topic: def.topic,
        region: def.region,
        location: def.location,
        joinLink: def.format !== EventFormat.IN_PERSON ? "https://meet.example-cxo.net/room/" + Math.random().toString(36).slice(2, 8) : null,
        agenda: "1. Welcome & framing (10 min)\n2. Peer case studies (30 min)\n3. Open discussion (40 min)\n4. Close & next steps (10 min)",
        startsAt,
        endsAt,
        capacity: def.capacity,
        spaceId: def.space?.id,
        segments: segmentIds.length ? { connect: segmentIds.map((id) => ({ id })) } : undefined,
      },
    });
    events.push(event);
  }

  // --- Registrations (incl. one waitlist scenario) ---
  for (const event of events) {
    const attendeeCount = Math.min(event.capacity ?? 999, Math.floor(Math.random() * 18) + 6);
    const attendees = pickN(members, attendeeCount);
    for (const m of attendees) {
      await db.registration.create({
        data: {
          eventId: event.id,
          memberId: m.id,
          status: RegistrationStatus.REGISTERED,
          addedToCalendar: Math.random() > 0.3,
        },
      }).catch(() => {});
    }
  }
  // Register "you" (Alex) for the two nearest upcoming events, and fully fill the Nordic dinner to create a waitlist demo
  const aiEvent = events[0];
  const dinner = events[1];
  await db.registration.upsert({
    where: { eventId_memberId: { eventId: aiEvent.id, memberId: you.id } },
    update: { status: RegistrationStatus.REGISTERED, addedToCalendar: true },
    create: { eventId: aiEvent.id, memberId: you.id, status: RegistrationStatus.REGISTERED, addedToCalendar: true },
  });

  const dinnerRegs = await db.registration.count({ where: { eventId: dinner.id, status: RegistrationStatus.REGISTERED } });
  const dinnerStatus = dinnerRegs >= (dinner.capacity ?? 24) ? RegistrationStatus.WAITLISTED : RegistrationStatus.REGISTERED;
  await db.registration.upsert({
    where: { eventId_memberId: { eventId: dinner.id, memberId: you.id } },
    update: { status: dinnerStatus },
    create: { eventId: dinner.id, memberId: you.id, status: dinnerStatus },
  });

  // --- Posts / Feeds ---
  const lobbyPosts = [
    { body: "Welcome to the 40 members who joined the network this quarter — great to have you. Introduce yourself below!", pinned: true },
    { body: "Reminder: the Annual CXO Summit in Copenhagen is now open for registration. Limited to 300 seats.", pinned: true },
    { body: "Congratulations to member Astrid Berg on her appointment to CEO at Nordvik Group.", pinned: false },
    { body: "New in the Library this week: the recording from last month's Cloud Migration War Stories session.", pinned: false },
  ];
  for (const p of lobbyPosts) {
    await db.post.create({ data: { authorId: members[0].id, spaceId: null, body: p.body, pinned: p.pinned } });
  }

  const spacePostBodies: Record<string, string[]> = {
    "cio-circle": [
      "How are you all approaching AI governance sign-off with your boards? Looking for concrete examples.",
      "Sharing a framework we use for vendor security review — happy to walk anyone through it 1:1.",
    ],
    "cfo-roundtable": [
      "Curious how others are structuring FP&A given the current rate environment.",
      "Anyone using a rolling 18-month forecast instead of annual budgeting? Would love to compare notes.",
    ],
    "nordic-chapter": [
      "Looking forward to the spring dinner — who's bringing a plus-one from their leadership team?",
    ],
    "ai-working-group": [
      "Draft AI governance one-pager attached for feedback ahead of Thursday's session.",
    ],
    "people-culture-circle": [
      "What's working for you on senior leader retention beyond compensation?",
    ],
  };
  for (const space of spaces) {
    const bodies = spacePostBodies[space.slug] ?? [];
    for (const body of bodies) {
      const author = pick(members);
      await db.post.create({ data: { authorId: author.id, spaceId: space.id, body } });
    }
  }

  // --- Notifications for "you" ---
  const notifDefs = [
    { type: "registration_confirmed", title: "You're registered", body: `You're confirmed for "${aiEvent.title}".`, link: `/events/${aiEvent.id}` },
    { type: "event_reminder", title: "Starting soon", body: `"${aiEvent.title}" starts in a few days — add it to your calendar if you haven't.`, link: `/events/${aiEvent.id}` },
    { type: "new_content", title: "New in the Library", body: "The recording from Cloud Migration War Stories is now available.", link: "/library" },
    { type: "mention", title: "You were mentioned", body: "Someone replied to your post in CFO Roundtable.", link: `/spaces/${spaces[1].slug}` },
    { type: "admin_announcement", title: "Annual CXO Summit registration is open", body: "Seats are limited to 300 — register early.", link: `/events/${events[4].id}` },
  ];
  for (const n of notifDefs) {
    await db.notification.create({ data: { memberId: you.id, ...n } });
  }

  // --- A few meeting requests, so "members with a 1:1" isn't zero in a fresh demo ---
  for (let i = 0; i < 9; i++) {
    const [a, b] = pickN(members, 2);
    await db.meetingRequest
      .create({
        data: {
          requestedById: a.id,
          requestedOfId: b.id,
          message: pick(CHALLENGE_POOL.map((c) => `Would love to compare notes on ${c}.`)),
          status: pick(["pending", "accepted"]),
        },
      })
      .catch(() => {});
  }

  // --- A benchmarking poll ---
  const poll = await db.poll.create({ data: { question: "What % of revenue is your IT budget?" } });
  for (const m of pickN(members, 14)) {
    await db.pollResponse.create({
      data: { pollId: poll.id, memberId: m.id, answer: pick(["<2%", "2-4%", "4-6%", "6-8%", ">8%"]) },
    }).catch(() => {});
  }

  // --- Content Library ---
  const cloudMigrationEvent = events[5];
  const benchmarkingEvent = events[6];

  const recordingsCollection = await db.collection.create({
    data: { name: "Event Recordings", description: "Session recordings and slides, auto-filed after each event.", coverColor: "#2d4356", order: 0 },
  });
  const briefingsCollection = await db.collection.create({
    data: { name: "Board Briefings", description: "Short briefs written for board-level conversations.", coverColor: "#3a3d5c", order: 1 },
  });
  const presentationsCollection = await db.collection.create({
    data: { name: "Member Presentations", description: "Decks and talks shared by members.", coverColor: "#4b3226", order: 2 },
  });
  const podcastCollection = await db.collection.create({
    data: { name: "Podcast", description: "Audio conversations with network members.", coverColor: "#5c2d4a", order: 3 },
  });

  await db.libraryItem.create({
    data: {
      collectionId: recordingsCollection.id,
      title: cloudMigrationEvent.title,
      description: "Full recording and slides from the session.",
      mediaType: "video",
      url: "https://videos.example-cxo.net/cloud-migration-war-stories",
      relatedEventId: cloudMigrationEvent.id,
      authorId: members[0].id,
      downloadable: false,
    },
  });
  await db.libraryItem.create({
    data: {
      collectionId: recordingsCollection.id,
      title: benchmarkingEvent.title,
      description: "Highlights from the benchmarking breakfast, including the aggregate poll results.",
      mediaType: "video",
      url: "https://videos.example-cxo.net/benchmarking-breakfast-2026",
      relatedEventId: benchmarkingEvent.id,
      authorId: members[0].id,
      downloadable: true,
    },
  });
  await db.libraryItem.create({
    data: {
      collectionId: briefingsCollection.id,
      title: "AI Governance: A One-Page Board Brief",
      description: "A one-pager distilling the network's AI governance discussions for board use.",
      mediaType: "pdf",
      url: "https://docs.example-cxo.net/ai-governance-brief.pdf",
      authorId: you.id,
      downloadable: true,
    },
  });
  await db.libraryItem.create({
    data: {
      collectionId: briefingsCollection.id,
      title: "Capital Allocation Discipline in a Downturn",
      description: "Talking points for the next board meeting on budget defense.",
      mediaType: "article",
      authorId: you.id,
      downloadable: false,
    },
  });
  await db.libraryItem.create({
    data: {
      collectionId: presentationsCollection.id,
      title: "Scaling AI Pilots Into Production",
      description: "Slides from a member's internal AI rollout, shared with permission.",
      mediaType: "pdf",
      url: "https://docs.example-cxo.net/scaling-ai-pilots.pdf",
      authorId: pick(members).id,
      downloadable: true,
    },
  });
  await db.libraryItem.create({
    data: {
      collectionId: podcastCollection.id,
      title: "Ep. 12 — Retaining Senior Talent in a Hybrid World",
      description: "A conversation with three CHROs from the network.",
      mediaType: "audio",
      url: "https://audio.example-cxo.net/ep-12-retention.mp3",
      authorId: pick(members).id,
      downloadable: false,
    },
  });

  console.log(`Seeded ${members.length} members, ${spaces.length} spaces, ${events.length} events.`);
  console.log(`Demo login: ${you.email} (Alex Reyes, CFO) — or any seeded member email.`);
  console.log(`Admin login: ${members[0].email} (${members[0].name}, ADMIN)`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
