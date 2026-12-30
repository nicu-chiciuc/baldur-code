// The desktop supplies its own shell. Only change the staged client, never the T3 checkout.
import { readFileSync, writeFileSync, rmSync, mkdirSync, copyFileSync } from "node:fs";
import { join } from "node:path";
import assert from "node:assert/strict";

export function brandDesktop(web: string, pack: string) {
  const modify = (source: string, transform: (s: string) => string) => {
    const path = join(web, source),
      old = readFileSync(path, "utf8");
    const next = transform(old);
    assert.notEqual(next, old, "Check the upstream component: " + source);
    writeFileSync(path, next);
  };
  // Omit the upstream PWA manifest, domain associations and app icons.
  const assets = join(web, "public");
  rmSync(assets, { recursive: true });
  mkdirSync(assets);
  copyFileSync(join(pack, "art/icon-book.png"), join(assets, "book.png"));
  modify("index.html", (s) =>
    s
      .replaceAll("T3 Code", "Baldur Code")
      .replace(/\s*<link rel="manifest"[^>]*>/, "")
      .replace('/favicon.ico" sizes="48x48"', '/book.png"')
      .replaceAll("/apple-touch-icon.png", "/book.png"),
  );
  modify(
    "src/components/T3AppIcon.tsx",
    () => `export function T3AppIcon(props: { readonly className?: string }) {
    return <img src="/book.png" alt="" className={props.className} />;
  }
`,
  );
  modify(
    "src/components/T3Wordmark.tsx",
    () => `import type { SVGProps } from "react";
export function T3Wordmark(props: SVGProps<SVGSVGElement>) {
  return <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinejoin="round">
    <path d="M12 6C9 4 6 4 2 4v15c4 0 7 0 10 2 3-2 6-2 10-2V4c-4 0-7 0-10 2Zm0 0v15" />
    <path d="m8 9-2 2 2 2m8-4 2 2-2 2" />
  </svg>;
}
`,
  );
  modify("src/components/sidebar/SidebarChrome.tsx", (s) =>
    s
      .replace("T3 Code home", "Baldur Code home")
      .replace('aria-label="T3"', "aria-hidden")
      .replace('{"Code"}', '{"Baldur Code"}'),
  );
  modify("src/components/ui/standalone-page.tsx", (s) =>
    s
      .replace('aria-label="T3 Code"', 'aria-label="Baldur Code"')
      .replace(">Code</span>", ">Baldur Code</span>"),
  );
}
