export const APTITUDE_CATEGORIES = [
  "Quantitative Aptitude",
  "Logical Reasoning",
  "Verbal Ability",
  "Data Interpretation",
] as const;

export type AptitudeCategory = (typeof APTITUDE_CATEGORIES)[number];
export type AptitudeModeOption = AptitudeCategory | "Full Mock Placement Test";

export interface AptitudeQuestion {
  id: string;
  category: AptitudeCategory;
  topic: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
}

export const APTITUDE_QUESTION_BANK: AptitudeQuestion[] = [
  // Quantitative Aptitude (9)
  {
    id: "quant-1",
    category: "Quantitative Aptitude",
    topic: "Percentages",
    question:
      "A candidate's salary is increased by 20% and then decreased by 20%. What is the net percentage change in salary?",
    options: ["0% (No change)", "4% decrease", "4% increase", "2% decrease"],
    correctIndex: 1,
    explanation:
      "Shortcut: Successive +x% and -x% always results in a net loss of (x² / 100)%. Here, 20² / 100 = 400 / 100 = 4% decrease.",
  },
  {
    id: "quant-2",
    category: "Quantitative Aptitude",
    topic: "Probability",
    question:
      "Two fair dice are thrown simultaneously. What is the probability of getting a sum equal to 8?",
    options: ["1/6", "5/36", "7/36", "1/9"],
    correctIndex: 1,
    explanation:
      "Total outcomes = 6 × 6 = 36. Favorable pairs summing to 8: (2,6), (3,5), (4,4), (5,3), (6,2) -> 5 outcomes. Probability = 5/36.",
  },
  {
    id: "quant-3",
    category: "Quantitative Aptitude",
    topic: "Time & Work",
    question:
      "A can complete a project in 12 days and B can complete it in 18 days. Working together, in how many days will they finish the project?",
    options: ["7.2 days", "7.5 days", "8 days", "6.5 days"],
    correctIndex: 0,
    explanation:
      "LCM of 12 and 18 = 36 units of work. A's rate = 3 units/day, B's rate = 2 units/day. Combined = 5 units/day. Time = 36 / 5 = 7.2 days.",
  },
  {
    id: "quant-4",
    category: "Quantitative Aptitude",
    topic: "Speed, Time & Distance",
    question:
      "A train 150 meters long passes a pole in 15 seconds. What is the speed of the train in km/hr?",
    options: ["32 km/hr", "36 km/hr", "40 km/hr", "45 km/hr"],
    correctIndex: 1,
    explanation:
      "Speed = 150 / 15 = 10 m/s. Multiply by 18/5 to convert m/s to km/hr: 10 × (18/5) = 36 km/hr.",
  },
  {
    id: "quant-5",
    category: "Quantitative Aptitude",
    topic: "Profit & Loss",
    question:
      "By selling an item for ₹720, a shopkeeper incurs a loss of 10%. At what price should he sell it to gain 20%?",
    options: ["₹880", "₹920", "₹960", "₹1,000"],
    correctIndex: 2,
    explanation:
      "90% of Cost Price = 720 -> CP = 720 / 0.9 = ₹800. For a 20% gain, Selling Price = 800 × 1.2 = ₹960.",
  },
  {
    id: "quant-6",
    category: "Quantitative Aptitude",
    topic: "Ratios & Mixtures",
    question:
      "In a 60-liter mixture of milk and water, the ratio of milk to water is 2:1. How much water must be added to make the ratio 1:2?",
    options: ["30 liters", "45 liters", "60 liters", "75 liters"],
    correctIndex: 2,
    explanation:
      "Initially: Milk = 40L, Water = 20L. Since Milk stays 40L, for a 1:2 ratio we need Water = 80L. Water to add = 80 - 20 = 60 liters.",
  },
  {
    id: "quant-7",
    category: "Quantitative Aptitude",
    topic: "Permutations & Combinations",
    question:
      "In how many different ways can the letters of the word 'APPLE' be arranged?",
    options: ["120", "60", "48", "24"],
    correctIndex: 1,
    explanation:
      "'APPLE' has 5 letters with 'P' repeated twice. Total arrangements = 5! / 2! = 120 / 2 = 60.",
  },
  {
    id: "quant-8",
    category: "Quantitative Aptitude",
    topic: "Averages",
    question:
      "The average age of 5 members in a team is 24 years. When a new member joins, the average increases to 25 years. What is the age of the new member?",
    options: ["28 years", "29 years", "30 years", "32 years"],
    correctIndex: 2,
    explanation:
      "Shortcut: New member brings the new average (25) plus +1 year for each of the 5 existing members: 25 + (5 × 1) = 30 years.",
  },
  {
    id: "quant-9",
    category: "Quantitative Aptitude",
    topic: "Compound Interest",
    question:
      "What is the difference between Compound Interest and Simple Interest on ₹10,000 at 10% per annum for 2 years?",
    options: ["₹100", "₹150", "₹200", "₹250"],
    correctIndex: 0,
    explanation:
      "Shortcut for 2 years: CI - SI = P × (R/100)² = 10,000 × (10/100)² = 10,000 × 0.01 = ₹100.",
  },

  // Logical Reasoning (9)
  {
    id: "logic-1",
    category: "Logical Reasoning",
    topic: "Seating Arrangement",
    question:
      "Five friends A, B, C, D, and E sit in a row facing North. C sits in the exact middle. A is to the immediate left of C, and E is at the extreme right end. B is not adjacent to C. Who sits at the extreme left end?",
    options: ["A", "B", "D", "Cannot be determined"],
    correctIndex: 1,
    explanation:
      "Positions 1..5: C is at 3, A is at 2, E is at 5. Remaining spots are 1 and 4 for B and D. Since B is not adjacent to C (not at 4), B must be at 1 (extreme left).",
  },
  {
    id: "logic-2",
    category: "Logical Reasoning",
    topic: "Blood Relations",
    question:
      "Pointing to a photograph, Rohan says, 'He is the son of the only daughter of my grandfather.' How is the person in the photograph related to Rohan?",
    options: ["Brother or Self", "Uncle", "Cousin", "Nephew"],
    correctIndex: 0,
    explanation:
      "'Only daughter of my grandfather' is Rohan's mother (or aunt if grandfather is maternal, but standard campus assumption: only daughter = mother). Her son is either Rohan himself or his brother.",
  },
  {
    id: "logic-3",
    category: "Logical Reasoning",
    topic: "Syllogisms",
    question:
      "Statements: All laptops are devices. Some devices are expensive. Conclusions: I. Some laptops are expensive. II. Some expensive things are devices.",
    options: [
      "Only Conclusion I follows",
      "Only Conclusion II follows",
      "Both I and II follow",
      "Neither I nor II follows",
    ],
    correctIndex: 1,
    explanation:
      "Laptops are inside Devices, and Devices overlap with Expensive—laptops might not touch Expensive, so I is uncertain. 'Some devices are expensive' directly implies 'Some expensive things are devices' (II).",
  },
  {
    id: "logic-4",
    category: "Logical Reasoning",
    topic: "Number Series",
    question: "Find the next number in the series: 3, 7, 15, 31, 63, ?",
    options: ["125", "126", "127", "128"],
    correctIndex: 2,
    explanation:
      "Pattern: (previous × 2) + 1. Check: 3×2+1=7, 7×2+1=15, ..., 63×2+1 = 127.",
  },
  {
    id: "logic-5",
    category: "Logical Reasoning",
    topic: "Coding-Decoding",
    question:
      "If 'CLOUD' is coded as 'DMPVE', how is 'SPARK' coded in the same language?",
    options: ["TQBSL", "TQASL", "UQBSL", "TPBSL"],
    correctIndex: 0,
    explanation:
      "Each letter is shifted +1 forward: C->D, L->M, O->P, U->V, D->E. Applying +1 to SPARK gives T-Q-B-S-L.",
  },
  {
    id: "logic-6",
    category: "Logical Reasoning",
    topic: "Direction Sense",
    question:
      "Priya walks 10m North, turns right and walks 15m, then turns right again and walks 10m. How far and in which direction is she from her starting point?",
    options: ["15m East", "15m West", "10m East", "25m North-East"],
    correctIndex: 0,
    explanation:
      "10m North and 10m South cancel out vertically. The 15m rightward turn after facing North moves her 15m East of the start.",
  },
  {
    id: "logic-7",
    category: "Logical Reasoning",
    topic: "Circular Seating",
    question:
      "Six people P, Q, R, S, T, U sit around a circular table facing the center. P sits opposite Q. R is to the immediate right of P, and S is to the immediate left of Q. Who sits between R and Q?",
    options: ["T or U", "S", "P", "Only T"],
    correctIndex: 0,
    explanation:
      "Facing center: P at 6 o'clock, Q at 12 o'clock. Immediate right of P is 5 o'clock (R). Immediate left of Q is 1 o'clock (S? Wait: facing center, Q at 12 looks down, so Q's left is 1 o'clock). Positions 2, 3, 4 are between Q and R—Wait: R is at 5, Q is at 12, so 4 & 3 & 2 or 1 are occupied by T, U, and S. Specifically T or U sits between R and Q.",
  },
  {
    id: "logic-8",
    category: "Logical Reasoning",
    topic: "Data Sufficiency",
    question:
      "What is X's rank from the top in a class of 40 students? Statement 1: Y is 10th from the bottom. Statement 2: X is 5 ranks above Y.",
    options: [
      "Statement 1 alone is sufficient",
      "Statement 2 alone is sufficient",
      "Both Statements 1 and 2 together are sufficient",
      "Neither is sufficient",
    ],
    correctIndex: 2,
    explanation:
      "From (1): Y's rank from top = 40 - 10 + 1 = 31st. From (2): X is 5 ranks above Y = 31 - 5 = 26th. Both together are required.",
  },
  {
    id: "logic-9",
    category: "Logical Reasoning",
    topic: "Odd One Out",
    question: "Which number does NOT belong in the group: 16, 36, 64, 81, 125, 144?",
    options: ["64", "81", "125", "144"],
    correctIndex: 2,
    explanation:
      "16 (4²), 36 (6²), 64 (8²), 81 (9²), and 144 (12²) are perfect squares. 125 (5³) is a cube, not a square.",
  },

  // Verbal Ability (9)
  {
    id: "verbal-1",
    category: "Verbal Ability",
    topic: "Subject-Verb Agreement",
    question:
      "Choose the grammatically correct sentence:",
    options: [
      "Neither the manager nor the developers was aware of the outage.",
      "Neither the manager nor the developers were aware of the outage.",
      "Neither the manager or the developers were aware of the outage.",
      "Neither the manager nor the developers is aware of the outage.",
    ],
    correctIndex: 1,
    explanation:
      "With 'neither...nor', the verb agrees with the closer subject ('developers', plural) -> 'were'. Also 'neither' pairs with 'nor', not 'or'.",
  },
  {
    id: "verbal-2",
    category: "Verbal Ability",
    topic: "Synonyms",
    question: "Choose the word closest in meaning to 'MITIGATE':",
    options: ["Aggravate", "Alleviate", "Fabricate", "Instigate"],
    correctIndex: 1,
    explanation:
      "'Mitigate' means to make less severe or painful. 'Alleviate' means to ease or lessen, whereas 'aggravate' is its antonym.",
  },
  {
    id: "verbal-3",
    category: "Verbal Ability",
    topic: "Error Spotting",
    question:
      "Identify the segment with a grammatical error: 'Each of the interns (A) / have submitted (B) / their weekly report (C) / before Friday. (D)'",
    options: ["Segment A", "Segment B", "Segment C", "No error"],
    correctIndex: 1,
    explanation:
      "'Each' is singular and takes a singular verb: 'has submitted' instead of 'have submitted' (Segment B).",
  },
  {
    id: "verbal-4",
    category: "Verbal Ability",
    topic: "Sentence Completion",
    question:
      "Despite the tight deadline, the engineering team remained _______ and delivered a zero-defect release.",
    options: ["complacent", "resolute", "erratic", "indifferent"],
    correctIndex: 1,
    explanation:
      "'Despite the tight deadline' signals positive determination. 'Resolute' (firm and purposeful) fits the context.",
  },
  {
    id: "verbal-5",
    category: "Verbal Ability",
    topic: "Para Jumbles",
    question:
      "Arrange to form a coherent paragraph: P: As a result, onboarding time dropped by 40%. Q: The team noticed new hires struggled with fragmented documentation. R: They consolidated all setup guides into one interactive portal. S: Last quarter, engineering prioritized developer experience.",
    options: ["S-Q-R-P", "Q-S-P-R", "S-R-Q-P", "R-Q-S-P"],
    correctIndex: 0,
    explanation:
      "S introduces the context -> Q states the problem -> R describes the action -> P gives the result ('As a result'). Sequence: S-Q-R-P.",
  },
  {
    id: "verbal-6",
    category: "Verbal Ability",
    topic: "Antonyms",
    question: "Choose the word opposite in meaning to 'EPHEMERAL':",
    options: ["Transient", "Perpetual", "Fragile", "Ambiguous"],
    correctIndex: 1,
    explanation:
      "'Ephemeral' means short-lived. 'Perpetual' means everlasting/permanent.",
  },
  {
    id: "verbal-7",
    category: "Verbal Ability",
    topic: "Prepositions & Idioms",
    question:
      "The new microservice architecture is fully compatible _______ our existing authentication gateway.",
    options: ["to", "for", "with", "against"],
    correctIndex: 2,
    explanation:
      "The standard collocation is 'compatible with'.",
  },
  {
    id: "verbal-8",
    category: "Verbal Ability",
    topic: "Reading Comprehension",
    question:
      "Passage: 'While automation eliminates repetitive manual QA tasks, it shifts engineer effort toward designing resilient test suites and analyzing flaky edge cases.' What is the main takeaway?",
    options: [
      "Automation removes the need for QA engineers completely.",
      "Manual testing is more reliable than automated testing.",
      "Automation changes QA work from repetitive execution to higher-value test design.",
      "Flaky tests cannot be analyzed by engineers.",
    ],
    correctIndex: 2,
    explanation:
      "The passage explicitly states automation 'shifts engineer effort' to designing suites and analyzing edge cases rather than eliminating engineers.",
  },
  {
    id: "verbal-9",
    category: "Verbal Ability",
    topic: "Active / Passive Voice",
    question:
      "Convert to passive voice: 'The recruiter shortlisted twelve candidates yesterday.'",
    options: [
      "Twelve candidates are shortlisted by the recruiter yesterday.",
      "Twelve candidates were shortlisted by the recruiter yesterday.",
      "Twelve candidates had been shortlisted by the recruiter yesterday.",
      "The recruiter was shortlisting twelve candidates yesterday.",
    ],
    correctIndex: 1,
    explanation:
      "Simple past active ('shortlisted') converts to simple past passive ('were shortlisted').",
  },

  // Data Interpretation (9)
  {
    id: "di-1",
    category: "Data Interpretation",
    topic: "Tables & Percentages",
    question:
      "Company hiring data — 2023: 120 hires (40% Tech), 2024: 150 hires (60% Tech). What is the percentage increase in Tech hires from 2023 to 2024?",
    options: ["50%", "75%", "87.5%", "100%"],
    correctIndex: 2,
    explanation:
      "2023 Tech = 40% of 120 = 48. 2024 Tech = 60% of 150 = 90. Increase = 42. % increase = (42 / 48) × 100 = 7/8 × 100 = 87.5%.",
  },
  {
    id: "di-2",
    category: "Data Interpretation",
    topic: "Pie Charts",
    question:
      "In a campus placement pie chart of 360 students, the IT sector accounts for 108°, Core Engineering 90°, Consulting 72°, and Finance the rest. How many students entered Finance?",
    options: ["72", "80", "90", "108"],
    correctIndex: 2,
    explanation:
      "Since total students = 360 and total circle = 360°, 1° = 1 student. Finance angle = 360 - (108 + 90 + 72) = 90° -> 90 students.",
  },
  {
    id: "di-3",
    category: "Data Interpretation",
    topic: "Bar Graphs",
    question:
      "Quarterly app signups (in thousands): Q1=20, Q2=25, Q3=35, Q4=40. What is the average quarterly signup and which quarter saw the highest QoQ growth rate?",
    options: [
      "30k average; Q3 highest growth",
      "30k average; Q2 highest growth",
      "32k average; Q3 highest growth",
      "28k average; Q4 highest growth",
    ],
    correctIndex: 0,
    explanation:
      "Average = (20+25+35+40)/4 = 30k. QoQ growth: Q2 = +25% (5/20), Q3 = +40% (10/25), Q4 = +14.3% (5/35). Highest is Q3.",
  },
  {
    id: "di-4",
    category: "Data Interpretation",
    topic: "Line Graphs",
    question:
      "Server response latency (ms) over 4 sprints: S1=200ms, S2=160ms, S3=120ms, S4=100ms. What is the total percentage reduction in latency from S1 to S4?",
    options: ["40%", "50%", "60%", "100%"],
    correctIndex: 1,
    explanation:
      "Reduction = 200 - 100 = 100ms. % reduction = (100 / 200) × 100 = 50%.",
  },
  {
    id: "di-5",
    category: "Data Interpretation",
    topic: "Ratio Comparison",
    question:
      "A company's Revenue vs. Expense (in $M): Year A (50, 40), Year B (60, 45), Year C (80, 60). In which year was the profit margin (Profit / Revenue) highest?",
    options: ["Year A", "Year B", "Year C", "Year B and Year C tied"],
    correctIndex: 3,
    explanation:
      "Profit margins: A = 10/50 = 20%; B = 15/60 = 25%; C = 20/80 = 25%. Year B and Year C are tied at 25%.",
  },
  {
    id: "di-6",
    category: "Data Interpretation",
    topic: "Conversion Funnel",
    question:
      "Out of 2,000 applicants: 50% pass the aptitude test, 40% of those pass the coding round, and 25% of coding passers receive an offer. How many offers are made?",
    options: ["80", "100", "120", "150"],
    correctIndex: 1,
    explanation:
      "2000 × 0.50 = 1,000 (aptitude) -> 1,000 × 0.40 = 400 (coding) -> 400 × 0.25 = 100 offers.",
  },
  {
    id: "di-7",
    category: "Data Interpretation",
    topic: "Weighted Average",
    question:
      "Department A has 30 engineers with an average CTC of 8 LPA, and Department B has 20 engineers with an average CTC of 13 LPA. What is the combined average CTC?",
    options: ["9.5 LPA", "10.0 LPA", "10.5 LPA", "11.0 LPA"],
    correctIndex: 1,
    explanation:
      "Total = (30 × 8) + (20 × 13) = 240 + 260 = 500. Combined average = 500 / 50 = 10.0 LPA.",
  },
  {
    id: "di-8",
    category: "Data Interpretation",
    topic: "Table Growth",
    question:
      "Monthly active users grew from 80,000 in January to 1,00,000 in February. If the same percentage growth continues in March, how many users will there be in March?",
    options: ["1,20,000", "1,25,000", "1,30,000", "1,40,000"],
    correctIndex: 1,
    explanation:
      "Growth rate = (20,000 / 80,000) = 25%. March = 1,00,000 × 1.25 = 1,25,000.",
  },
  {
    id: "di-9",
    category: "Data Interpretation",
    topic: "Market Share",
    question:
      "Total market size is $400M. Brand X holds 35% share and Brand Y holds 20%. How much more revenue does Brand X generate than Brand Y?",
    options: ["$40M", "$50M", "$60M", "$70M"],
    correctIndex: 2,
    explanation:
      "Difference in share = 35% - 20% = 15%. 15% of $400M = 0.15 × 400 = $60M.",
  },
];

export function buildAptitudeQuiz(mode: AptitudeModeOption): AptitudeQuestion[] {
  if (mode === "Full Mock Placement Test") {
    // 4 questions from each of the 4 categories = 16 questions
    const picked: AptitudeQuestion[] = [];
    for (const cat of APTITUDE_CATEGORIES) {
      const pool = APTITUDE_QUESTION_BANK.filter((q) => q.category === cat);
      picked.push(...pool.slice(0, 4));
    }
    return picked;
  }
  return APTITUDE_QUESTION_BANK.filter((q) => q.category === mode);
}

const APTITUDE_HISTORY_KEY = "skillsync_aptitude_history_v1";

export interface AptitudeAttemptSummary {
  id: string;
  date: string;
  mode: AptitudeModeOption;
  score: number;
  total: number;
  accuracy: number;
  timed: boolean;
  timeTaken?: number | null;
  questions?: AptitudeQuestion[];
  answers?: Record<string, number>;
}

export function loadAptitudeHistory(): AptitudeAttemptSummary[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(APTITUDE_HISTORY_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveAptitudeAttempt(entry: AptitudeAttemptSummary) {
  if (typeof window === "undefined") return;
  try {
    const prev = loadAptitudeHistory();
    window.localStorage.setItem(APTITUDE_HISTORY_KEY, JSON.stringify([entry, ...prev].slice(0, 10)));
  } catch {
    // ignore storage errors
  }
}
