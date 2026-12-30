/** No app imports. The same resolver drives a row, a picker entry and a historical turn. */
export const names = {
  astra: "Astra",
  sol: "Sol",
  claude: "Claude",
  codex: "Codex",
  gemini: "Gemini",
  grok: "Grok",
  cursor: "Cursor",
  replay: "Replay",
  unknown: "T3 Code",
} as const;

export type Face = keyof typeof names;
export type Rim = "active" | "busy" | "waiting" | "quiet";

const aliases: ReadonlyArray<readonly [Face, RegExp]> = [
  ["astra", /(?:^|[^a-z0-9])astra(?:$|[^a-z0-9])/i],
  ["sol", /(?:^|[^a-z0-9])sol(?:$|[^a-z0-9])/i],
  [
    "claude",
    /(?:^|[^a-z0-9])(?:claude(?:code|agent)?|anthropic|sonnet|opus|haiku)(?:$|[^a-z0-9])/i,
  ],
  ["gemini", /(?:^|[^a-z0-9])(?:gemini|antigravity)(?:$|[^a-z0-9])/i],
  ["grok", /(?:^|[^a-z0-9])grok(?:$|[^a-z0-9])/i],
  ["cursor", /(?:^|[^a-z0-9])(?:cursor|composer)(?:$|[^a-z0-9])/i],
  ["codex", /(?:^|[^a-z0-9])(?:codex|gpt(?:[0-9]+o?)?|openai|o[134])(?:$|[^a-z0-9])/i],
  ["replay", /(?:^|[^a-z0-9])(?:dev)?replay(?:$|[^a-z0-9])/i],
];

export function faceFor(model: string, provider?: string | null): Face {
  for (const text of [model, provider]) {
    if (!text) continue;
    for (const [face, pattern] of aliases) if (pattern.test(text)) return face;
  }
  return "unknown";
}

export function frameFor(status: string | undefined | null, selected: boolean): Rim | undefined {
  switch (status) {
    case "waiting":
    case "approval":
    case "input":
    case "request":
    case "limited":
    case "failed":
      return "waiting";
    case "working":
    case "connecting":
    case "preparing":
    case "reconnecting":
      return "busy";
    case "offline":
      return "quiet";
    default:
      return selected ? "active" : undefined;
  }
}

interface Run {
  readonly id: string;
  readonly providerInstanceId: string;
  readonly modelSelection: { readonly model: string; readonly instanceId: string };
}

const index = new WeakMap<readonly Run[], Map<string, Run>>();

/** Use only the producing run. T3 already stabilizes this array across streamed tokens. */
export function authorFor(runs: readonly Run[], id: string | null | undefined) {
  if (!id) return undefined;
  let byId = index.get(runs);
  if (!byId) {
    byId = new Map(runs.map((run) => [run.id, run]));
    index.set(runs, byId);
  }
  const run = byId.get(id);
  if (!run) return undefined;
  const { model, instanceId } = run.modelSelection;
  const face = faceFor(
    model,
    instanceId === run.providerInstanceId ? instanceId : instanceId + "/" + run.providerInstanceId,
  );
  return { face, name: face === "unknown" ? model || names.unknown : names[face], model };
}
