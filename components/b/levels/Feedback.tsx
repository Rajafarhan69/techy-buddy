// Shared by Level1/Level2: shows the engine's answer feedback in a polite live region. Words, not tick emojis.
import type { SubmitResult } from "@/lib/game/types";
import s from "./Feedback.module.css";

export function Feedback({ result }: { result: SubmitResult | null }) {
  return (
    <div className={`${s.box} ${result ? (result.ok ? s.ok : s.no) : ""}`} aria-live="polite" role="status">
      {result && <><b>{result.ok ? "Correct" : "Not yet"}</b> {result.message}</>}
    </div>
  );
}
