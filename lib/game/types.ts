// Shared game types (owner: A). B imports these; never redefine them.

export type LevelId = 1 | 2 | 3;
export type Status = "intro" | "playing" | "won" | "timeout";

/** Tab symbols. Every colour cue is paired with one of these symbols + its name. */
export type Sym = "tri" | "dot" | "star" | "dia";

export type SubmitResult = { ok: boolean; message: string };

/** Props every level component receives from the game shell (A). */
export interface LevelProps {
  /** True when puzzle actions must be blocked (time is up, game over). Disable every input/button. */
  disabled: boolean;
  /** Send the player's answer. The engine checks it (and the clock) and returns feedback to show. */
  onSubmit: (answer: string) => SubmitResult;
  /** Tell the shell the player uncovered a hidden clue (e.g. "l1-history"). Safe to call more than once. */
  onClue: (clueId: string) => void;
  /** Optional: tell the shell the player tried a fake exit (counted on the ending screen). */
  onFakeExit?: (what: string) => void;
}

export interface Fragment { id: "A" | "B"; title: string; value: string; note: string }

export interface GameState {
  status: Status;
  startedAt: number | null;
  endsAt: number | null;
  finishedAt: number | null;
  level: LevelId;
  solved: Record<LevelId, boolean>;
  fragments: Fragment[];
  wrong: Record<LevelId, number>;
  hints: Record<LevelId, boolean>;
  clues: string[];
}
