// Resource names from the original demo, with playback levels for the unedited clips.
export const gameSounds = {
  PAPER: { label: "Page turn", gain: 0.9 },
  GAM_12C1: { label: "Metal chime", gain: 1 },
  BUTTON1: { label: "Stone button", gain: 0.66 },
  GAM_12A1: { label: "Short click", gain: 1 },
  GAM_12B1: { label: "Latch", gain: 0.82 },
  GAM_12D1: { label: "Wood tap", gain: 0.76 },
  TEXTPOP: { label: "Text pop", gain: 1.55 },
  GAM_11: { label: "Shimmer", gain: 1.5 },
} as const;

export type AlertKind = "completion" | "input";
export type GameSound = keyof typeof gameSounds;
export type Cue = GameSound | "original" | "silent";
export const defaults: Record<AlertKind, GameSound> = { completion: "PAPER", input: "GAM_12C1" };
export function isCue(value: unknown): value is Cue {
  return (
    typeof value === "string" &&
    (value === "original" || value === "silent" || Object.hasOwn(gameSounds, value))
  );
}

const key = (kind: AlertKind) => "t3code:gate-alerts:v1:" + kind;
const temporary = new Map<AlertKind, Cue>();
export function saveCue(kind: AlertKind, cue: Cue) {
  try {
    if (cue === defaults[kind]) localStorage.removeItem(key(kind));
    else localStorage.setItem(key(kind), cue);
    temporary.delete(kind);
  } catch {
    temporary.set(kind, cue);
  }
}
export function selectedCue(kind: AlertKind): Cue {
  const current = temporary.get(kind);
  if (current) return current;
  try {
    const stored = localStorage.getItem(key(kind));
    if (isCue(stored)) return stored;
  } catch {
    // Storage can be disabled by the browser.
  }
  return defaults[kind];
}

export function notificationClip(kind: AlertKind, stock: string) {
  const active =
    typeof document !== "undefined" &&
    document.body?.classList.contains("gate-pointers") &&
    document.documentElement.classList.contains("dark");
  const cue = active ? selectedCue(kind) : "original";
  if (cue === "silent") return null;
  if (cue === "original") return { url: stock, gain: 1 };
  return { url: "/gate/sounds/" + cue + ".wav", gain: gameSounds[cue].gain };
}
