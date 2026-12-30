import { readFileSync } from "node:fs";
import { join } from "node:path";
import assert from "node:assert/strict";
import { commandTheme } from "./commands.ts";

// Plain HTML clients use gate.css directly. T3's dark class selects the kit
// and the adapter together so changing appearance never mixes two palettes.
export function desktopTheme(skin: string) {
  const included = new Set<string>();
  function source(name: string): string {
    assert.match(name, /^[a-z-]+\.css$/);
    if (included.has(name)) return "";
    included.add(name);
    const css = readFileSync(join(skin, name), "utf8");
    return css.replace(/@import\s+"\.\/([a-z-]+\.css)";/g, (_match, file) => source(file));
  }
  // A scope's root matches :scope explicitly, not an ordinary descendant selector.
  const commands = commandTheme(JSON.parse(readFileSync(join(skin, "commands.json"), "utf8")));
  const style = (source("gate.css") + "\n" + commands + "\n" + source("desktop.css"))
    .replace(/^:root, html\.dark, html body /gm, ":scope, :scope body ")
    .replace(/^(?:html\b|:root\b)/gm, ":scope");
  assert.ok(!style.includes("@import"));
  const plain = `
  .gate-face, [data-gate-draft-portraits] {display:none}
  [data-gate-provider-icon] {display:contents}
  [data-gate-speaker] {position:absolute;width:1px;height:1px;padding:0;margin:-1px;
    overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}`;
  return `/* Generated for the desktop. T3 owns the dark class. */
@scope (html:not(.dark)) {${plain}
}
@media (forced-colors:active) {${plain}
}
@media not (forced-colors:active) {
@scope (html.dark) {
${style}
}
}
`;
}
