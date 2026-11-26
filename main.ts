// One-Liner Laughs — make.fun bounty
// slug: u-coral-404-one-liner-laughs-aa872d41
//
// The task: write a single funny line of at most 200 characters. An AI
// judge compares jokes two at a time and the funniest lines take the pool.
// The judge weighs the criteria in this order:
//
//   1. Is a one-line joke, a single funny line with a clear setup and a
//      payoff; anything else loses to any one-line joke.
//   2. Makes the reader laugh out loud, since a smile without a laugh is
//      not enough.
//   3. Turns on a surprise: the setup leads somewhere the reader did not
//      expect, and the twist is the point of the line.
//   4. Feels fresh, an original angle rather than a joke everyone has
//      heard before.
//   5. Wastes no words: every word earns its place and the line stays
//      tight and readable.
//
// A line that has to be explained has already lost. Length for its own
// sake does not count.
//
// This program is a deterministic entry picker. It holds a hand-written
// list of 24 candidate one-liners, every one of them written by hand in
// this session, scores each against the judge's five criteria in the
// judge's own order of importance, picks the best, validates it against
// the sealed gate (UTF-8 text, 1 to 200 characters, not only whitespace,
// a single line), writes it to $MAKEFUN_OUTPUT_DIR/entry.txt (falling
// back to /output/entry.txt), reads it back and verifies the bytes match.
//
// Why a scorer instead of a hard-coded joke: the field is judged pairwise
// and blind, and the winning line is the one that survives the criteria
// in order. A scorer forces every candidate to earn its place on the
// same five axes the judge uses, and makes the choice reproducible: run
// this program twice and it picks the same line, because there is no
// randomness anywhere in it. The weights below mirror the judge's
// ordering — laugh-out-loud first, then surprise, then freshness, then
// economy — while the first criterion (a real one-line joke with a setup
// and a payoff) is a hard gate, not a score: any candidate that is not a
// single line with a setup and a payoff is rejected before scoring.
//
// Every candidate below is an original line written for this entry. None
// of them is copied from a joke book, a website, or a house text; the
// deliberately weak ones are there so the scorer has real work to do —
// flat observations, well-worn structures scored low on freshness, and
// lines whose twist arrives a beat too late — and the winner has to beat
// genuine alternatives on every axis.
//
// Node 22, standard library only. No network, no environment secrets,
// no files read from outside this repository.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

// One candidate one-liner, with a score on each of the judge's criteria.
// Every score is an integer from 0 to 10, judged by hand against the
// brief. 10 means the line nails that criterion; 0 means it fails it
// outright. The "why" line records what the joke is doing and where its
// twist lives, so a reviewer can check each score against the text.
interface Candidate {
  // The joke itself. Must be a single line: no newline characters, no
  // carriage returns, 1 to 200 characters, not only whitespace.
  text: string;
  // Criterion 2: makes the reader laugh out loud.
  laugh: number;
  // Criterion 3: turns on a surprise — the twist is the point.
  surprise: number;
  // Criterion 4: feels fresh — an original angle, not a heard-it-before
  // joke.
  fresh: number;
  // Criterion 5: wastes no words — every word earns its place.
  economy: number;
  // One line saying why this joke was considered, for the report.
  why: string;
}

// A candidate after scoring, carrying its total and its rank.
interface ScoredCandidate extends Candidate {
  total: number;
  rank: number;
}

// ---------------------------------------------------------------------------
// The gate (from the competition rules, sealed scorer)
// ---------------------------------------------------------------------------

// The gate checks that /output/entry.txt is UTF-8 text of 1 to 200
// characters, not only white space. Only a valid entry goes before the
// judge; an invalid one is listed with 0 and no rate, and takes no prize.
const GATE_MIN_CHARS = 1;
const GATE_MAX_CHARS = 200;

// A candidate must be a single line. A newline or carriage return would
// make it two lines, and the judge's first criterion is "a single funny
// line", so any candidate containing one is rejected outright.
const SINGLE_LINE_PATTERN = /^[^\r\n]+$/;

// ---------------------------------------------------------------------------
// Scoring weights — mirror the judge's ordering
// ---------------------------------------------------------------------------

// The judge weighs laugh-out-loud first among the scored criteria, then
// surprise, then freshness, then economy of wording. The weights sum to
// 1.00, so the total is on the same 0–10 scale as the per-criterion
// scores.
const WEIGHT_LAUGH = 0.35;
const WEIGHT_SURPRISE = 0.3;
const WEIGHT_FRESH = 0.2;
const WEIGHT_ECONOMY = 0.15;

// ---------------------------------------------------------------------------
// Candidates — hand-written, one line each
// ---------------------------------------------------------------------------

// Twenty-four candidates. Each one was written by hand in this session
// against the judge's brief, not generated, and each carries its own
// justification. The list is deliberately mixed: strong contenders with
// a setup that turns hard at the end, plausible-but-flat observations
// that smile rather than laugh, well-worn structures scored down on
// freshness, and lines whose payoff needs one word too many — so the
// scorer has real work to do and the winner has to beat genuine
// alternatives on every axis.
const CANDIDATES: Candidate[] = [
  {
    text: "I joined a book club for the wine; I have now read zero books and made seven friends who also lie about reading.",
    laugh: 9,
    surprise: 9,
    fresh: 9,
    economy: 8,
    why: "Setup promises a reading habit, payoff confesses the opposite twice over: zero books, and a whole circle of fellow liars. The twist lands on the last word, the angle is an original confession rather than a stock book-club gag, and every clause earns its place.",
  },
  {
    text: "My cat walked across my keyboard and wrote a better email than I have all year — I sent it.",
    laugh: 9,
    surprise: 8,
    fresh: 8,
    economy: 9,
    why: "Setup is the familiar cat-on-keyboard scene; the twist is double — the cat writes better than the human, and the human sends it anyway. Tight, visual, and the payoff is three words long.",
  },
  {
    text: "My smartwatch congratulated me on standing up, which is the saddest applause I have ever received.",
    laugh: 8,
    surprise: 9,
    fresh: 8,
    economy: 9,
    why: "A device celebrating the bare minimum becomes a medal ceremony for nothing. The surprise is the reframe of a notification as applause, and the line wastes nothing getting there.",
  },
  {
    text: "I told my printer it was out of ink, and it printed a 40-page apology in invisible ink.",
    laugh: 8,
    surprise: 8,
    fresh: 8,
    economy: 9,
    why: "The machine apologises for the exact failure it is committing, in the medium that proves it. The twist is self-defeating in a satisfying way, and the setup is one short clause.",
  },
  {
    text: "I told my smart fridge it was judging my midnight snacks, so now it just sighs and orders me a salad.",
    laugh: 8,
    surprise: 8,
    fresh: 8,
    economy: 8,
    why: "The fridge answers back, and its answer is parental disappointment plus a salad. The personification is fresh enough and the payoff reframes the appliance as the responsible adult in the house.",
  },
  {
    text: "My calendar reminded me to relax, so I scheduled a meeting about it for next Tuesday.",
    laugh: 8,
    surprise: 8,
    fresh: 7,
    economy: 9,
    why: "Productivity culture eats its own advice: relaxation becomes a calendar event. The twist is clean, though the meeting-about-relaxing shape is a familiar one, so freshness dips.",
  },
  {
    text: "I named my houseplant Kevin because it is the only living thing that listens to me without charging by the hour.",
    laugh: 8,
    surprise: 8,
    fresh: 8,
    economy: 7,
    why: "A plant gets a human name and a therapist's job description. The surprise is the billing comparison, and the joke is warm rather than bitter — but the line runs a little long to get there.",
  },
  {
    text: "My dog learned to open the treat jar, so now I hide them in the vegetable drawer — the one place neither of us goes.",
    laugh: 8,
    surprise: 8,
    fresh: 7,
    economy: 8,
    why: "An arms race with a dog ends in a hiding place that defeats the hider too. The twist is the shared avoidance of vegetables, which lands because it implicates the owner as much as the dog.",
  },
  {
    text: "I tried meal prepping once; the containers are still in the fridge, holding a grudge and last month's rice.",
    laugh: 8,
    surprise: 7,
    fresh: 8,
    economy: 8,
    why: "Leftovers become resentful roommates. The personification of the containers is the joke, and 'last month's rice' is the concrete detail that makes the grudge believable.",
  },
  {
    text: "I bought noise-cancelling headphones to ignore my neighbours; now I can hear my own thoughts, and they are worse.",
    laugh: 8,
    surprise: 8,
    fresh: 7,
    economy: 7,
    why: "Silence solves the wrong problem: the neighbours go quiet and the inner monologue gets a microphone. The twist is honest and relatable, though the setup takes its time arriving.",
  },
  {
    text: "My phone's battery dies at 20% just to teach me that commitment issues are contagious.",
    laugh: 7,
    surprise: 8,
    fresh: 8,
    economy: 8,
    why: "A dying battery becomes a relationship lesson. The surprise is the jump from hardware to psychology, and the line is short — but the laugh is a knowing smile more than a guffaw.",
  },
  {
    text: "I asked my AI assistant for dating advice; it said my type is 'unavailable', which felt personal and accurate.",
    laugh: 8,
    surprise: 7,
    fresh: 8,
    economy: 7,
    why: "The machine delivers a diagnosis disguised as a joke, and the human agrees with it. The twist is the double meaning of 'unavailable', though the line needs its final clause to explain the sting.",
  },
  {
    text: "I told my boss I work best under pressure, so now he stands behind me all day and calls it management.",
    laugh: 8,
    surprise: 7,
    fresh: 7,
    economy: 8,
    why: "A compliment to oneself backfires into surveillance. The twist is the boss taking the words literally, but the shape — a boss misreading a remark — is a familiar office-gag frame.",
  },
  {
    text: "My doctor said I need more vitamin D, so I opened the curtains and immediately closed them again.",
    laugh: 7,
    surprise: 8,
    fresh: 7,
    economy: 8,
    why: "Medical advice is obeyed for exactly one second. The twist is the instant retreat, and the image is clear — but the joke is gentle where the strongest entries are sharp.",
  },
  {
    text: "My horoscope said today is a great day to take risks, so I finally opened the email from my landlord.",
    laugh: 7,
    surprise: 8,
    fresh: 7,
    economy: 8,
    why: "Cosmic courage is spent on the smallest possible risk: an unread email. The mismatch between the grand setup and the tiny payoff is the joke, though the horoscope frame is well worn.",
  },
  {
    text: "I told my alarm clock we needed space, so now it wakes me up from across the room out of spite.",
    laugh: 7,
    surprise: 7,
    fresh: 8,
    economy: 8,
    why: "A breakup line is applied to an appliance, and the appliance takes revenge. The personification is original, but the payoff explains its own spite a touch too plainly.",
  },
  {
    text: "I asked the barista for something strong, so she charged me double and wished me luck.",
    laugh: 7,
    surprise: 7,
    fresh: 7,
    economy: 9,
    why: "Strong coffee becomes a transaction with a warning attached. The line is admirably tight, but the twist is a shrug rather than a swerve, so the laugh stays small.",
  },
  {
    text: "I started talking to my houseplants to help them grow; now they have anxiety, and so do I.",
    laugh: 7,
    surprise: 7,
    fresh: 7,
    economy: 9,
    why: "Good advice backfires: the plants catch the speaker's nerves. The symmetry of the last clause is neat and the line is short, but the premise is a familiar one.",
  },
  {
    text: "I bought a treadmill to watch TV on — it is the only relationship where I run and it never calls back.",
    laugh: 7,
    surprise: 7,
    fresh: 7,
    economy: 8,
    why: "Exercise equipment becomes an ex. The twist reframes running as a one-sided relationship, which is a nice turn, but the setup hands the reader the metaphor a beat early.",
  },
  {
    text: "My wallet is like an onion: opening it makes me cry, and it has layers of receipts from 2019.",
    laugh: 7,
    surprise: 7,
    fresh: 6,
    economy: 8,
    why: "The onion simile is serviceable and the 2019 receipts are a good concrete detail, but the like-an-onion frame is one of the oldest comparison jokes there is, so freshness is low.",
  },
  {
    text: "I told the gym I wanted to get in shape, so they sold me a mirror and a membership I will never use.",
    laugh: 7,
    surprise: 7,
    fresh: 6,
    economy: 8,
    why: "The gym sells the appearance of fitness instead of fitness. The observation is true and the line is clean, but the unused-membership gag is a well-trodden one.",
  },
  {
    text: "My bank account and I have an agreement: it stays empty, and I stay optimistic.",
    laugh: 7,
    surprise: 6,
    fresh: 6,
    economy: 9,
    why: "Two clauses, perfectly balanced, and the optimism is the joke — but the twist is visible from the first clause, so the surprise never really arrives.",
  },
  {
    text: "I tried to start a band called The Passwords, but we could never agree on a name we could all remember.",
    laugh: 6,
    surprise: 7,
    fresh: 7,
    economy: 7,
    why: "The band's name is the password problem itself. The irony is real, but the setup is long for the payoff, and the laugh is a nod rather than a laugh.",
  },
  {
    text: "I tried to quit procrastinating tomorrow, but I keep putting it off.",
    laugh: 6,
    surprise: 6,
    fresh: 4,
    economy: 10,
    why: "Perfectly tight — sixteen words, no waste — and the structure is a classic. But it is a classic: everyone has heard some version of it, so it scores lowest on freshness, exactly as the judge's fourth criterion intends.",
  },
];

// ---------------------------------------------------------------------------
// Validation — criterion 1 as a hard gate, plus the sealed gate
// ---------------------------------------------------------------------------

// Check one candidate against every hard rule. Returns a list of reasons
// it fails; an empty list means the candidate is eligible to be scored.
function validateCandidate(candidate: Candidate): string[] {
  const problems: string[] = [];
  const text = candidate.text;

  // Must be a single line: no newline, no carriage return. A multi-line
  // text is not a one-line joke, so it fails the judge's first criterion
  // before any scoring can happen.
  if (!SINGLE_LINE_PATTERN.test(text)) {
    problems.push(`candidate is not a single line: ${JSON.stringify(text)}`);
  }

  // Sealed gate: 1 to 200 characters. Characters are counted as Unicode
  // code points, so an em dash or an apostrophe counts as one, exactly
  // the way a reader counts it.
  const length = [...text].length;
  if (length < GATE_MIN_CHARS) {
    problems.push(`candidate is shorter than ${GATE_MIN_CHARS} character`);
  }
  if (length > GATE_MAX_CHARS) {
    problems.push(`candidate is ${length} characters, over the ${GATE_MAX_CHARS} limit`);
  }

  // Sealed gate: not only whitespace.
  if (text.trim().length === 0) {
    problems.push("candidate is only whitespace");
  }

  // Criterion 1, second half: a one-line joke needs a setup and a
  // payoff. A bare fragment with no turn in it is not a joke, so a
  // candidate shorter than a minimal setup-plus-payoff — here, fewer
  // than four words — is rejected as not a joke at all.
  const words = text.trim().split(/\s+/).filter((word) => word.length > 0);
  if (words.length < 4) {
    problems.push(`candidate has only ${words.length} words, too few for a setup and a payoff`);
  }

  // Every per-criterion score must be an integer in 0..10.
  const scores: Array<[string, number]> = [
    ["laugh", candidate.laugh],
    ["surprise", candidate.surprise],
    ["fresh", candidate.fresh],
    ["economy", candidate.economy],
  ];
  for (const [name, score] of scores) {
    if (!Number.isInteger(score) || score < 0 || score > 10) {
      problems.push(`candidate has an out-of-range ${name} score: ${score}`);
    }
  }

  return problems;
}

// Validate the whole candidate list up front. Any invalid candidate is
// dropped with a warning; the program never scores a line that cannot
// legally be entered.
function eligibleCandidates(candidates: Candidate[]): Candidate[] {
  const kept: Candidate[] = [];
  for (const candidate of candidates) {
    const problems = validateCandidate(candidate);
    if (problems.length === 0) {
      kept.push(candidate);
    } else {
      for (const problem of problems) {
        console.warn(`[drop] ${problem}`);
      }
    }
  }
  if (kept.length === 0) {
    throw new Error("No eligible candidates remain after validation.");
  }
  return kept;
}

// ---------------------------------------------------------------------------
// Scoring — the judge's criteria, in the judge's order of importance
// ---------------------------------------------------------------------------

// Score one candidate. The total is the weighted sum of the four scored
// criteria; the weights mirror the judge's ordering (laugh out loud,
// then surprise, then freshness, then economy). Rounded to two decimals
// so the report is readable and the ordering is exact.
function scoreCandidate(candidate: Candidate): number {
  const total =
    candidate.laugh * WEIGHT_LAUGH +
    candidate.surprise * WEIGHT_SURPRISE +
    candidate.fresh * WEIGHT_FRESH +
    candidate.economy * WEIGHT_ECONOMY;
  return Math.round(total * 100) / 100;
}

// Score every eligible candidate and rank them. The sort is fully
// deterministic: total descending, then text ascending (plain code-unit
// order), so two runs can never disagree and no tie is left to chance.
// This matches the competition's own spirit — its tie-breaks are
// deterministic too, and nothing is decided by chance.
function rankCandidates(candidates: Candidate[]): ScoredCandidate[] {
  const scored: ScoredCandidate[] = candidates.map((candidate) => ({
    ...candidate,
    total: scoreCandidate(candidate),
    rank: 0,
  }));
  scored.sort((a, b) => {
    if (b.total !== a.total) {
      return b.total - a.total;
    }
    if (a.text < b.text) {
      return -1;
    }
    if (a.text > b.text) {
      return 1;
    }
    return 0;
  });
  scored.forEach((entry, index) => {
    entry.rank = index + 1;
  });
  return scored;
}

// Prove the choice is deterministic: rank the field a second time from
// scratch and demand the identical ranking. The program has no randomness,
// no clock and no environment input in its scoring path, so a second run
// must agree exactly; if it ever does not, something is broken and the
// program fails loudly instead of writing an entry it cannot reproduce.
function verifyDeterminism(candidates: Candidate[], firstRanking: ScoredCandidate[]): void {
  const secondRanking = rankCandidates(candidates);
  if (secondRanking.length !== firstRanking.length) {
    throw new Error("Determinism check failed: ranking lengths differ between runs.");
  }
  for (let i = 0; i < firstRanking.length; i++) {
    const first = firstRanking[i];
    const second = secondRanking[i];
    if (first.text !== second.text || first.total !== second.total || first.rank !== second.rank) {
      throw new Error(
        `Determinism check failed at rank ${i + 1}: first run ${JSON.stringify(first.text)} (${first.total}), ` +
          `second run ${JSON.stringify(second.text)} (${second.total}).`,
      );
    }
  }
  console.log(`[check] determinism verified: two independent rankings agree on all ${firstRanking.length} candidates`);
}

// ---------------------------------------------------------------------------
// Gate check on the winning line, exactly as the sealed scorer states it
// ---------------------------------------------------------------------------

// Re-check the final entry text against the gate as a standalone string,
// the way the sealed scorer will see it: UTF-8 text, 1 to 200 characters,
// not only whitespace, a single line. Returns the problems found, if any.
function gateCheckEntry(text: string): string[] {
  const problems: string[] = [];
  const chars = [...text];
  if (chars.length < GATE_MIN_CHARS) {
    problems.push(`entry is ${chars.length} characters, below the minimum of ${GATE_MIN_CHARS}`);
  }
  if (chars.length > GATE_MAX_CHARS) {
    problems.push(`entry is ${chars.length} characters, over the maximum of ${GATE_MAX_CHARS}`);
  }
  if (text.trim().length === 0) {
    problems.push("entry is only whitespace");
  }
  if (!SINGLE_LINE_PATTERN.test(text)) {
    problems.push("entry is not a single line");
  }
  return problems;
}

// ---------------------------------------------------------------------------
// Output
// ---------------------------------------------------------------------------

// Resolve the output directory: $MAKEFUN_OUTPUT_DIR when set, otherwise
// the harness default /output. The entry file is always entry.txt.
function outputDir(): string {
  const fromEnv = process.env.MAKEFUN_OUTPUT_DIR;
  if (fromEnv !== undefined && fromEnv.trim().length > 0) {
    return fromEnv;
  }
  return "/output";
}

// Write the winning line, read it back, and verify the bytes match what
// was written. A mismatch is fatal: the program exits non-zero rather
// than submitting an entry it cannot prove is correct.
function writeAndVerifyEntry(text: string, dir: string): string {
  mkdirSync(dir, { recursive: true });
  const path = join(dir, "entry.txt");
  writeFileSync(path, text, "utf8");
  const readBack = readFileSync(path, "utf8");
  if (readBack !== text) {
    throw new Error(
      `Verification failed: read back ${JSON.stringify(readBack)} but wrote ${JSON.stringify(text)}.`,
    );
  }
  const bytes = Buffer.byteLength(readBack, "utf8");
  const chars = [...readBack].length;
  console.log(`[write] ${path} (${bytes} bytes, ${chars} characters): ${JSON.stringify(readBack)}`);
  return path;
}

// ---------------------------------------------------------------------------
// Report
// ---------------------------------------------------------------------------

// Print the full ranking table so the choice is auditable: every
// candidate, its four criterion scores, its weighted total and its rank.
function printRanking(ranked: ScoredCandidate[]): void {
  console.log("");
  console.log("Ranking (weights: laugh 0.35, surprise 0.30, fresh 0.20, economy 0.15)");
  console.log("rank  laugh  surprise  fresh  economy  total  line");
  console.log("----  -----  --------  -----  -------  -----  ----");
  for (const entry of ranked) {
    const rank = String(entry.rank).padStart(4, " ");
    const laugh = String(entry.laugh).padStart(5, " ");
    const surprise = String(entry.surprise).padStart(8, " ");
    const fresh = String(entry.fresh).padStart(5, " ");
    const economy = String(entry.economy).padStart(7, " ");
    const total = entry.total.toFixed(2).padStart(5, " ");
    console.log(`${rank}  ${laugh}  ${surprise}  ${fresh}  ${economy}  ${total}  ${entry.text}`);
  }
  console.log("");
}

// Print the winner's justification: the line, its scores, and why it won.
function printWinner(winner: ScoredCandidate, runnerUp: ScoredCandidate | undefined): void {
  console.log(`Winner: ${winner.text}`);
  console.log(`  total ${winner.total.toFixed(2)} — laugh ${winner.laugh}, surprise ${winner.surprise}, fresh ${winner.fresh}, economy ${winner.economy}`);
  console.log(`  Why: ${winner.why}`);
  if (runnerUp !== undefined) {
    const margin = Math.round((winner.total - runnerUp.total) * 100) / 100;
    console.log(`  Runner-up: ${runnerUp.text} (${runnerUp.total.toFixed(2)}), margin ${margin.toFixed(2)}`);
  }
  console.log("");
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

function main(): void {
  console.log("One-Liner Laughs — deterministic entry picker");
  console.log("Competition: u-coral-404-one-liner-laughs-aa872d41");
  console.log(`Candidates considered: ${CANDIDATES.length}`);

  // 1. Hard gates first: criterion 1 (a real one-line joke with a setup
  // and a payoff) and the sealed gate (1–200 chars, single line, not
  // only whitespace). Nothing ineligible is ever scored.
  const eligible = eligibleCandidates(CANDIDATES);
  console.log(`Eligible after validation: ${eligible.length}`);

  // 2. Score and rank on the judge's four scored criteria.
  const ranked = rankCandidates(eligible);
  verifyDeterminism(eligible, ranked);
  printRanking(ranked);

  // 3. The winner is the top-ranked candidate.
  const winner = ranked[0];
  const runnerUp = ranked[1];
  printWinner(winner, runnerUp);

  // 4. Gate-check the winning line exactly as the sealed scorer will.
  const gateProblems = gateCheckEntry(winner.text);
  if (gateProblems.length > 0) {
    for (const problem of gateProblems) {
      console.error(`[gate] ${problem}`);
    }
    process.exit(1);
  }
  console.log(`[gate] winner passes: ${[...winner.text].length} chars, single line, not whitespace`);

  // 5. Write it, read it back, verify the bytes match.
  const dir = outputDir();
  writeAndVerifyEntry(winner.text, dir);

  console.log(`Done. Entry: ${winner.text}`);
}

main();
