import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";
import { gameSounds, isCue, notificationClip, saveCue, selectedCue } from "./cues";

describe("Baldur’s Gate alert choices", () => {
  const data = new Map<string, string>();
  const classes = new Set<string>();
  beforeEach(() => {
    data.clear();
    classes.clear();
    classes.add("dark");
    classes.add("gate-pointers");
    const classList = { contains: (name: string) => classes.has(name) };
    vi.stubGlobal("document", { body: { classList }, documentElement: { classList } });
    vi.stubGlobal("localStorage", {
      getItem: (k: string) => data.get(k) ?? null,
      setItem: (k: string, v: string) => data.set(k, v),
      removeItem: (k: string) => data.delete(k),
    });
  });
  afterEach(() => {
    vi.unstubAllGlobals();
  });
  it("resolves two distinct original effects only inside the themed renderer", () => {
    expect(notificationClip("completion", "done")?.url).toBe("/gate/sounds/PAPER.wav");
    expect(notificationClip("input", "in")?.url).toBe("/gate/sounds/GAM_12C1.wav");
    classes.delete("dark");
    expect(notificationClip("completion", "done")).toEqual({ url: "done", gain: 1 });
    classes.add("dark");
    classes.delete("gate-pointers");
    expect(notificationClip("input", "in")).toEqual({ url: "in", gain: 1 });
  });
  it("keeps choices independent and can silence an event or use the T3 defaults", () => {
    saveCue("input", "silent");
    saveCue("completion", "BUTTON1");
    expect(notificationClip("input", "stock")).toBeNull();
    expect(notificationClip("completion", "stock")?.url).toBe("/gate/sounds/BUTTON1.wav");
    saveCue("completion", "original");
    expect(notificationClip("completion", "stock")?.url).toBe("stock");
    saveCue("completion", "PAPER");
    saveCue("input", "GAM_12C1");
    expect(data.size).toBe(0);
  });
  it("accepts only known sound resources", () => {
    for (const name of Object.keys(gameSounds)) expect(isCue(name)).toBe(true);
    for (const name of ["toString", "__proto__", "/elsewhere", "", null, 3])
      expect(isCue(name)).toBe(false);
    saveCue("input", "GAM_11");
    for (const k of data.keys()) data.set(k, "/elsewhere");
    expect(selectedCue("input")).toBe("GAM_12C1");
  });
});
