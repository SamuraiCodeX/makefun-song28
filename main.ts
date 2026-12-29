// Birthday-Eve Landslide
// A tiny deterministic emitter: assemble, audit, then persist one line.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

interface GateRule {
  readonly floor: number;
  readonly ceiling: number;
}

interface AuditReport {
  readonly candidate: string;
  readonly characterCount: number;
  readonly problems: readonly string[];
}

const SONG_GATE: GateRule = { floor: 1, ceiling: 200 };
const OUTPUT_FILENAME = "entry.txt";
const FALLBACK_DIRECTORY = "/output";

// The confession is stored as a frozen sequence of narrative beats.
// Joining the beats in declaration order must reproduce the entry verbatim.
const NARRATIVE_BEATS: readonly string[] = Object.freeze([
  "Fleetwood Mac's \"Landslide\": every birthday-eve drive home ",
  "I replay Stevie Nicks cracking on \"children get older\" three times, ",
  "pretending it's the road making my eyes water.",
]);

function assembleBeats(beats: readonly string[]): string {
  return beats.reduce((accumulated, beat) => accumulated + beat, "");
}

function auditCandidate(candidate: string, gate: GateRule): AuditReport {
  const problems: string[] = [];
  const characterCount = candidate.length;

  if (characterCount < gate.floor) {
    problems.push(`below minimum ${gate.floor}`);
  }
  if (characterCount > gate.ceiling) {
    problems.push(`above maximum ${gate.ceiling}`);
  }
  if (candidate.includes("\n") || candidate.includes("\r")) {
    problems.push("contains a line break");
  }
  if (candidate.trim() !== candidate) {
    problems.push("has leading or trailing whitespace");
  }

  return { candidate, characterCount, problems };
}

function resolveOutputDirectory(environment: NodeJS.ProcessEnv): string {
  const configured = environment.MAKEFUN_OUTPUT_DIR;
  return configured !== undefined && configured.length > 0
    ? configured
    : FALLBACK_DIRECTORY;
}

function persistReport(report: AuditReport): string {
  if (report.problems.length > 0) {
    throw new Error(`entry rejected: ${report.problems.join("; ")}`);
  }

  const directory = resolveOutputDirectory(process.env);
  mkdirSync(directory, { recursive: true });

  const destination = join(directory, OUTPUT_FILENAME);
  writeFileSync(destination, report.candidate, { encoding: "utf8" });
  return destination;
}

function main(): void {
  const assembled = assembleBeats(NARRATIVE_BEATS);
  const report = auditCandidate(assembled, SONG_GATE);
  persistReport(report);
  console.log(`${report.candidate} (${report.characterCount} characters)`);
}

main();
