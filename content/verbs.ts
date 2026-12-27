/** The four phrases of Mahek's own sentence. Everything on the site belongs to one, or to life. */
export type Verb = "spot" | "build" | "lead" | "tell";
export type Kind = Verb | "life";

export const verbs: {
  id: Verb;
  /** Words from the hero sentence, in order. */
  phrase: string;
  how: string;
  proof: { figure: string; text: string };
}[] = [
  {
    id: "spot",
    phrase: "spotting the problem,",
    how: "Understand people first, then map the problem. Someone has to ask what happens to real people on the receiving end, and back the answer with evidence.",
    proof: { figure: "QMIND", text: "research on how AI affects people, since October 2026" },
  },
  {
    id: "build",
    phrase: "building the thing,",
    how: "Prototype fast, then test honestly. Blind-spot detection worked. Turn signals and haptics are still partial.",
    proof: { figure: "3.5 m+", text: "of blind-spot detection on Smart-Bike" },
  },
  {
    id: "lead",
    phrase: "leading the team,",
    how: "Plan, delegate, present, repeat. From a DECA chapter to first-years testing 3D-printed tourniquets at QBIT.",
    proof: { figure: "250+", text: "students led as DECA president" },
  },
  {
    id: "tell",
    phrase: "and telling the story.",
    how: "Good work still has to be understood. At Queen's Engineering Competition that means challenges that bridge technical work and real-world impact.",
    proof: { figure: "100+", text: "people aged 14 to 24 at the networking I led for Youth in Policing" },
  },
];
