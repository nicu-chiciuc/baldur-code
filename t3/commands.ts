// Bind a control to its meaning once, regardless of which T3 view renders it.
// No observers or runtime icon replacement. T3 owns every SVG, hit area and badge.
export const surfaces = {
  B: "icon-compass",
  T: "metal-terminal",
  F: "metal-projects",
  D: "metal-compare",
  P: "metal-request",
  L: "metal-link",
  M: "metal-device",
  A: "icon-party",
  S: "icon-talk",
} as const;
export const artwork: Record<string, string> = {
  "messages-square": surfaces.S,
  "message-square": surfaces.S,
  "message-circle": surfaces.S,
  bot: surfaces.A,
  globe: surfaces.B,
  earth: surfaces.B,
  files: surfaces.F,
  "folder-tree": surfaces.F,
  folder: surfaces.F,
  "folder-open": surfaces.F,
  "square-terminal": surfaces.T,
  terminal: surfaces.T,
  "file-diff": surfaces.D,
  "git-pull-request-arrow": surfaces.P,
  link: surfaces.L,
  link2: surfaces.L,
  smartphone: surfaces.M,
  "square-pen": "icon-quill",
  "book-open": "icon-book",
  "scroll-text": "icon-scroll",
  "user-round": "icon-profile",
  users: "icon-party",
  scale: "icon-balance",
  lock: "icon-lock",
  "git-fork": "metal-fork",
  "git-branch": "metal-branch",
  "corner-left-up": "metal-reply",
  reply: "metal-reply",
  "text-wrap": "metal-wrap",
  copy: "metal-copy",
  "clipboard-copy": "metal-copy",
  search: "metal-search",
  plus: "metal-plus",
  "chart-no-axes-column": "metal-usage",
  mic: "metal-microphone",
  play: "metal-play",
  "list-plus": "metal-queue",
  workflow: "metal-workflow",
  download: "metal-pull",
  upload: "metal-push",
  "corner-up-right": "metal-steer",
};
// These shapes encode state by fill, color or motion, including mixed checkboxes,
// progress indicators, warning signs and the various Git outcomes.
export const stateSymbols = new Set([
  "activity",
  "audio-lines",
  "battery",
  "check",
  "check-check",
  "circle",
  "circle-alert",
  "circle-check",
  "circle-dashed",
  "circle-dot",
  "circle-dot-dashed",
  "circle-slash",
  "circle-stop",
  "circle-x",
  "git-merge",
  "git-pull-request-closed",
  "git-pull-request-draft",
  "loader-circle",
  "octagon-alert",
  "octagon-x",
  "square",
  "square-dashed",
  "triangle-alert",
  "trending-down",
  "trending-up",
]);
export type CommandSheet = {
  columns: number;
  rows: number;
  names: Record<string, { asset: string } | { cell: number } | { state: true }>;
};

export function commandTheme(sheet: CommandSheet) {
  const selectors: string[] = [];
  const rules: string[] = [];
  for (const [key, asset] of Object.entries(surfaces)) {
    rules.push(
      "[data-gate-surface-art=" +
        key +
        "],[data-gate-tab-art=" +
        key +
        "] {--gate-glyph:var(--gate-" +
        asset +
        ")}",
    );
  }
  // The exceptional shapes stay vector so color, stroke changes and motion still work.
  for (const [name, entry] of Object.entries(sheet.names)) {
    if ("state" in entry) continue;
    const selector =
      name === "screen-rotation" ? "[data-gate-command=screen-rotation]" : ".lucide.lucide-" + name;
    selectors.push(selector);
    if ("asset" in entry) {
      rules.push(
        selector + " {--gate-command:var(--gate-" + entry.asset + ") center/contain no-repeat}",
      );
    } else {
      const x = ((entry.cell % sheet.columns) / (sheet.columns - 1)) * 100;
      const y = (Math.floor(entry.cell / sheet.columns) / (sheet.rows - 1)) * 100;
      rules.push(
        selector +
          " {--gate-command:var(--gate-commands) " +
          x.toFixed(6) +
          "% " +
          y.toFixed(6) +
          "% / " +
          sheet.columns * 100 +
          "% " +
          sheet.rows * 100 +
          "% no-repeat}",
      );
    }
  }
  // An explicit control treatment always wins. Restrict the path-hiding rule to
  // known shapes so extensions and the user-defined project icon picker survive.
  const except = [
    ".gate-arrow",
    "[data-gate-inlay]",
    "[data-gate-tab-art]",
    "[data-gate-machine=laptop]",
    "[data-gate-machine=desktop]",
    "[data-gate-inlay] > svg",
    "[data-gate-mark] svg",
    "[data-gate-icon] svg",
    "[data-gate-surface-art] svg",
    "[data-gate-file-editor] svg",
    "[data-gate-profile-chooser] svg",
    "[data-gate-provider-icon] svg",
    "[data-gate-project-art] svg",
    ".gate-project-option",
    "[data-gate-relationship=provider] svg",
    ".animate-spin",
  ];
  rules.push(
    "svg:is(" +
      selectors.join(",") +
      "):not(:where(" +
      except.join(",") +
      ")) {background:var(--gate-command); & > :not(title,desc) {visibility:hidden}}",
  );
  return rules.join("\n");
}
