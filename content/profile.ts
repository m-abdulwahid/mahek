export const profile = {
  name: "Mahek Abdul-Wahid",
  kicker: ["Electrical Engineering", "Builder", "Leader"],
  // Verbatim. Do not edit.
  hero: "I'm a second-year electrical engineering student at Queen's who invites the idea of: spotting the problem, building the thing, leading the team, and telling the story. Hardware, AI research, product thinking, community work, and consulting all live here.",
  meta: [
    "Queen's class of 2029",
    "Oshawa / Kingston",
    "Open to Summer 2027, Toronto first",
  ],
  stats: [
    { value: "7", label: "projects" },
    { value: "4", label: "hackathons" },
    { value: "250+", label: "students led" },
  ],
  avatar: {
    src: "/avatar/avatar.png",
    width: 960,
    height: 960,
    alt: "Pixel-art Mahek in a black hijab, gold glasses, purple headphones and a plum hoodie with a name necklace",
    note: "mini me, actually me",
  },
} as const;

export const links = {
  email: "mahek.abdulwahid@gmail.com",
  linkedin: "https://ca.linkedin.com/in/mahek-abdul-wahid-bb613b333",
  github: "https://github.com/m-abdulwahid",
  /** Set to "/resume.pdf" once the file is in public/. */
  resume: null as string | null,
};

// TODO: example labels until Mahek picks her own. Each label is a category in captions.md.
export const highlights = ["build", "research", "lead", "community", "life"];

export const steps = [
  {
    title: "Understand people",
    evidence: [
      "Best Buy sales associate",
      "Youth in Policing: led networking for 100+ people aged 14 to 24",
    ],
  },
  {
    title: "Map the problem",
    evidence: ["ScamBench: how AI affects the people on the receiving end"],
  },
  {
    title: "Prototype fast",
    evidence: [
      "Smart-Bike: Arduino, ESP32-CAM and CAD-designed mounts",
      "Four hackathons",
    ],
  },
  {
    title: "Test honestly",
    evidence: [
      "Smart-Bike: blind-spot detection at 3.5 m+, with turn signals and haptics logged as partial",
      "QBIT: testing 3D-printed tourniquet prototypes",
    ],
  },
  {
    title: "Communicate and lead",
    evidence: [
      "DECA: led 250+ students",
      "QEC: designing communications challenges",
    ],
  },
];
