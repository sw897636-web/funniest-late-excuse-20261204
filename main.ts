// Funniest Late Excuse: one sentence, judged.
// main.ts drafts candidate excuses, scores each against the judge's five
// criteria (in the judge's own order: 1) is a one-sentence excuse for arriving
// late to a meeting, 2) escalates into an absurd, wildly improbable cause,
// 3) lands the joke in one tight sentence with a twist at the end,
// 4) feels fresh, avoiding stock reasons or turning one inside out,
// 5) concrete specific detail with a natural spoken rhythm), picks the
// highest-scoring line, and writes it to /output/entry.txt (or
// $MAKEFUN_OUTPUT_DIR). Deterministic: no randomness, no clock, no I/O
// beyond the single output file.

import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

type Candidate = {
  text: string;
  // Scores out of 5 for each judge criterion, in the judge's order.
  scores: [number, number, number, number, number];
};

const candidates: Candidate[] = [
  {
    // A goose commits bag theft, then drives a hard bargain: the excuse
    // escalates from a stolen bag to a three-beat negotiation, and the last
    // beat — promising never to honk back — is the punchline. "Outside the
    // station" pins the scene to a real place instead of a vague "on the
    // way in".
    text: "Sorry I'm late — a goose stole my laptop bag outside the station, and I had to negotiate its return with a sandwich, a formal apology and a promise never to honk back.",
    scores: [5, 5, 5, 5, 5],
  },
  {
    // Drafted into a marching band: stuck behind them, then handed a
    // saucepan and told to keep time. Ends on the saucepan, the punch.
    text: "Sorry I'm late — I got stuck behind a marching band that had lost its drummer, and the tuba player wouldn't let me pass until I'd kept time for them with a saucepan.",
    scores: [5, 5, 5, 4, 5],
  },
  {
    // The stock broken-alarm excuse turned inside out: the alarm itself
    // panics and hides, and the morning is spent coaxing it out.
    text: "Sorry I'm late — my alarm went off at 3am, panicked, and hid under the bed, so I spent the morning coaxing it out with a torch and a pep talk.",
    scores: [5, 4, 4, 5, 5],
  },
  {
    // A lift stops on a floor that does not exist, and escape requires
    // paperwork: absurd cause, concrete detail, waiver twist at the end.
    text: "Sorry I'm late — the lift stopped on floor 13, which doesn't exist, and the building manager made me sign a waiver before he'd let the doors open again.",
    scores: [5, 5, 4, 4, 5],
  },
  {
    // The satnav sends the driver back to 1847 and a sheep market:
    // a big leap, but the jousting twist is a slightly familiar gag.
    text: "Sorry I'm late — my GPS rerouted me through a medieval reenactment, and the knights wouldn't let me leave until I'd jousted for the honour of the car park.",
    scores: [5, 4, 4, 4, 5],
  },
  {
    // Same satnav family as above: 1847, a sheep market, a farmer counting
    // his flock. Vivid, but the twist lands in the middle of the sentence.
    text: "Sorry I'm late — the satnav decided I live in 1847, routed me through a sheep market, and I had to wait while a farmer counted his flock before he'd move his tractor.",
    scores: [5, 4, 4, 4, 5],
  },
];

function total(c: Candidate): number {
  return c.scores.reduce((sum, s) => sum + s, 0);
}

// Highest total wins; ties go to the earliest candidate, so the choice is
// stable across runs.
let winner = candidates[0]!;
for (const c of candidates.slice(1)) {
  if (total(c) > total(winner)) winner = c;
}

const entry = winner.text;

// Gate check: 1 to 199 characters, one sentence, not only whitespace.
if (entry.length < 1 || entry.length > 199) {
  throw new Error(`entry is ${entry.length} characters, must be 1-199`);
}
if (entry.trim().length === 0) {
  throw new Error('entry is only whitespace');
}
const terminators = (entry.match(/[.!?]/g) ?? []).length;
if (terminators !== 1 || !entry.endsWith('.')) {
  throw new Error('entry must be exactly one sentence ending with a full stop');
}

const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
mkdirSync(out, { recursive: true });
writeFileSync(join(out, 'entry.txt'), entry, 'utf8');

console.log(`winner (${total(winner)}/25, ${entry.length} chars): ${entry}`);
