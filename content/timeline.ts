import type { Verb } from "./verbs";

export type TimelineEntry = {
  verb: Verb;
  role: string;
  org: string;
  dates: string;
  line?: string;
};

export const timeline: { period: string; entries: TimelineEntry[] }[] = [
  {
    period: "Queen's, second year",
    entries: [
      {
        role: "Communications Challenge Coordinator",
        org: "Queen's Engineering Competition", verb: "tell",
        dates: "Since 2026",
        line: "Designing challenges that bridge technical work and real-world impact.",
      },
      {
        role: "Design team member, ScamBench",
        org: "QMIND", verb: "spot",
        dates: "Oct 2026 – present",
        line: "Researching how AI affects people.",
      },
    ],
  },
  {
    period: "Queen's, first year",
    entries: [
      {
        role: "First Year Program Coordinator",
        org: "QBIT", verb: "lead",
        dates: "2025 – Spring 2026",
        line: "Coordinated and mentored first-years, and tested 3D-printed tourniquet prototypes.",
      },
      { role: "Sales Associate", org: "Best Buy", verb: "tell", dates: "Apr – Sep 2026" },
    ],
  },
  {
    period: "High school, Grade 12",
    entries: [
      {
        role: "President",
        org: "DECA", verb: "lead",
        dates: "2022 – 2025",
        line: "Led 250+ students.",
      },
      {
        role: "Deputy PM of Student Voice",
        org: "Student Council", verb: "lead",
        dates: "2022 – 2025",
      },
    ],
  },
  {
    period: "High school, Grade 11",
    entries: [
      {
        role: "Youth in Policing",
        org: "Youth in Policing", verb: "lead",
        dates: "Nov 2024 – Mar 2025",
        line: "Led networking for 100+ people aged 14 to 24.",
      },
      {
        role: "Marketing Executive",
        org: "Muslim Student Association", verb: "tell",
        dates: "2023 – 2025",
      },
    ],
  },
];

export const hackathons = [
  { name: "Hack the North", project: "Kitchen Companion" },
  { name: "Ignition Hacks 2026", project: "Atelier" },
  { name: "[TODO: third hackathon]", project: "[TODO: project]" },
  { name: "[TODO: fourth hackathon]", project: "[TODO: project]" },
];
