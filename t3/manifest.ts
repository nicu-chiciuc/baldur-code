import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, basename } from "node:path";
import assert from "node:assert/strict";

type Entry = {
  file: string;
  isEntry?: boolean;
  isDynamicEntry?: boolean;
  imports?: string[];
  dynamicImports?: string[];
  assets?: string[];
  css?: string[];
};

// T3 drops unreachable worker code after Vite has registered it. Never publish a
// dangling entry. Check the emitted chunks as well as the manifest dependency graph.
export function checkedManifest(build: string) {
  const graph: Record<string, Entry> = JSON.parse(
    readFileSync(join(build, ".vite/manifest.json"), "utf8"),
  );
  const missing = Object.entries(graph).filter(([, entry]) => !existsSync(join(build, entry.file)));
  for (const [key, entry] of missing) {
    const file = entry.file;
    assert.equal(key, "_worker_" + file, "Missing Vite output " + file);
    assert.match(file, /^assets\/[\w.-]+-[\w-]{8}\.m?js$/);
    assert.ok(!entry.isEntry && !entry.isDynamicEntry);
    for (const [, other] of Object.entries(graph)) {
      assert.ok(
        !other.imports?.includes(key) && !other.dynamicImports?.includes(key),
        "Imported worker " + file,
      );
    }
    for (const path of readdirSync(build, { recursive: true, encoding: "utf8" })) {
      if (path.startsWith(".vite/") || !/\.(?:m?js|css|html|json|webmanifest)$/.test(path))
        continue;
      assert.ok(
        !readFileSync(join(build, path)).includes(basename(file)),
        "Referenced worker " + file + " in " + path,
      );
    }
    delete graph[key];
  }
  for (const entry of Object.values(graph)) {
    for (const path of [entry.file, ...(entry.css ?? []), ...(entry.assets ?? [])]) {
      assert.ok(existsSync(join(build, path)), "Missing " + path);
    }
    for (const imp of [...(entry.imports ?? []), ...(entry.dynamicImports ?? [])])
      assert.ok(graph[imp], imp);
  }
  return JSON.stringify(graph, null, 2) + "\n";
}
