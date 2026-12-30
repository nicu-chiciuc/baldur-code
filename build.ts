// Build from a release tag in an installed T3 checkout. Never patch that checkout.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import {
  copyFileSync,
  cpSync,
  existsSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  renameSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { join, resolve } from "node:path";
import { checkedManifest } from "./t3/manifest.ts";
import { desktopTheme } from "./t3/theme.ts";
import { gameSounds } from "./t3/src/cues.ts";

const root = import.meta.dirname;
const version = "0.1.16";
const revision = "64fe9a63cd58b36bf61ef950796c1a2f7fcfcbff";
const [checkout, pack] = process.argv.slice(2);
assert(checkout && pack, "Supply an installed T3 checkout and an external media directory.");
const repo = resolve(checkout);
const adapter = join(root, "t3");
const ui = join(root, "ui");
const read = (file: string) => readFileSync(file, "utf8");
const git = (...args: string[]) => execFileSync("git", args, { cwd: repo, encoding: "utf8" });
assert.equal(git("rev-parse", "v" + version + "^{commit}").trim(), revision);
assert.equal(
  git("diff", "--name-only", revision, "--", "packages", "pnpm-lock.yaml", "package.json"),
  "",
  "T3 workspace packages and dependencies must match the release.",
);
const media = [
  ...Array.from(
    read(join(ui, "art.css")).matchAll(/url\("\.\/(art\/[\w-]+\.png)"\)/g),
    (m) => m[1],
  ),
  ...Object.keys(gameSounds).map((key) => "sounds/" + key + ".wav"),
];
assert.equal(media.filter((file) => file.startsWith("art/")).length, 178);
for (const file of media) {
  const entry = lstatSync(join(pack, file));
  assert(entry.isFile() && entry.size > 0, file);
}
const build = join(root, "build");
mkdirSync(build, { recursive: true });
const tmp = mkdtempSync(join(build, "stage-"));
const name = "Baldur-Code-T3-" + version;
const out = join(tmp, name);
const archive = name + "-PRIVATE.zip";
try {
  const notices = Array.from(
    git("show", revision + ":third-party-licenses.config.json").matchAll(
      /"noticeFile":\s*"([^"]+)"/g,
    ),
    (m) => m[1],
  );
  const tar = join(tmp, "source.tar");
  git(
    "archive",
    "--output",
    tar,
    revision,
    ...new Set([
      ...notices,
      "apps/web",
      "apps/server/src/device/deviceToolVersions.json",
      "apps/server/package.json",
      "apps/desktop/package.json",
      "assets/prod",
      "native/libghostty-vt",
      "scripts/lib",
      "tsconfig.base.json",
      "tsconfig.effect.json",
      "package.json",
      "pnpm-workspace.yaml",
      "third-party-licenses.config.json",
      "third-party-licenses",
      "LICENSE",
    ]),
  );
  const run = (cmd: string, args: string[], cwd = tmp, env = process.env) =>
    execFileSync(cmd, args, { cwd, env, stdio: "inherit" });
  run("tar", ["-xf", tar]);
  rmSync(tar);
  // Stop Git at the staging boundary. From a subdirectory of another repo
  // git apply otherwise skips all paths outside that prefix and exits successfully.
  const patch = join(adapter, "interface.patch");
  const patchEnv = { ...process.env, GIT_CEILING_DIRECTORIES: build };
  run("git", ["apply", "--whitespace=error", patch], tmp, patchEnv);
  run("git", ["apply", "--reverse", "--check", patch], tmp, patchEnv);
  assert(
    read(join(tmp, "apps/web/src/components/sidebar/SidebarChrome.tsx")).includes(
      "data-gate-chrome",
    ),
  );
  const web = join(tmp, "apps/web");
  // Restrict Tailwind to web sources. A linked dependency tree can otherwise be
  // traversed by the scanner when the temporary build sits inside a Git repo.
  const css = join(web, "src/index.css");
  const baseStyle = read(css);
  assert(baseStyle.includes('@import "tailwindcss";'));
  writeFileSync(
    css,
    baseStyle.replace(
      '@import "tailwindcss";',
      '@import "tailwindcss" source("./");\n@source "../index.html";\n@source "../epub-preview.html";',
    ),
  );
  cpSync(join(adapter, "src"), join(web, "src/bg"), { recursive: true });
  for (const path of [
    "node_modules",
    "packages",
    "apps/web/node_modules",
    "apps/desktop/node_modules",
    "apps/server/node_modules",
    "scripts/node_modules",
  ]) {
    if (existsSync(join(repo, path))) symlinkSync(join(repo, path), join(tmp, path), "dir");
  }
  const env = Object.fromEntries(
    Object.entries(process.env).filter(([k]) => !k.startsWith("VITE_")),
  );
  Object.assign(env, {
    APP_VERSION: version,
    T3CODE_SINGLE_ORIGIN_DEV: "1",
    T3CODE_WEB_SOURCEMAP: "false",
  });
  run(
    join(tmp, "node_modules/.bin/effect-tsgo"),
    ["tsc", "--project", "apps/web/tsconfig.json", "--noEmit"],
    tmp,
    env,
  );
  run(join(tmp, "node_modules/.bin/vp"), ["test", "run", "--project", "unit", "src/bg"], web, env);
  run(join(tmp, "node_modules/.bin/vp"), ["build", "--outDir", out], web, env);

  writeFileSync(join(out, ".vite/manifest.json"), checkedManifest(out));
  const gate = join(out, "gate");
  mkdirSync(gate);
  for (const dir of [ui, adapter]) {
    for (const file of readdirSync(dir).filter((f) => f.endsWith(".css") || f === "commands.json"))
      copyFileSync(join(dir, file), join(gate, file));
  }
  const theme = desktopTheme(gate);
  for (const file of readdirSync(gate)) rmSync(join(gate, file));
  writeFileSync(join(gate, "theme.css"), theme);
  for (const dir of ["art", "sounds"]) mkdirSync(join(gate, dir));
  for (const file of media) copyFileSync(join(pack, file), join(gate, file));
  copyFileSync(join(ui, "Lucide-LICENSE.txt"), join(out, "Lucide-LICENSE.txt"));
  copyFileSync(join(tmp, "LICENSE"), join(out, "T3-LICENSE.txt"));
  assert(existsSync(join(out, "third-party-licenses.json")));
  const index = join(out, "index.html");
  const html = read(index)
    .replace("</head>", '<link rel="stylesheet" href="/gate/theme.css">\n</head>')
    .replace("<body>", '<body class="gate-pointers">');
  assert(
    html.includes("gate-pointers") &&
      html.includes("/gate/theme.css") &&
      !html.includes("/gate/start.js"),
  );
  for (const [, file] of html.matchAll(/(?:src|href)="\/((?:assets|gate)\/[^"]+)"/g))
    assert(existsSync(join(out, file)), file);
  writeFileSync(index, html);
  for (const file of readdirSync(out, { recursive: true, encoding: "utf8" })) {
    const path = join(out, file);
    assert(
      !lstatSync(path).isSymbolicLink() && !/\.(map|log|sqlite)$|\.env|\.DS_Store/.test(file),
      file,
    );
    if (/\.(js|css|html|json)$/.test(file))
      assert(
        !/\/(?:Users|Volumes|home)\/[\w.-]+\/|\/gate\/start\.js|localhost:46938/.test(read(path)),
        file,
      );
  }
  run("zip", ["-Xqr", archive, name]);
  run("unzip", ["-tq", archive]);
  renameSync(join(tmp, archive), join(build, archive));
  console.log("Private test only. Built", join(build, archive));
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
