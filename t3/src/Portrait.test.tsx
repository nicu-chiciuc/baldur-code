import { describe, expect, it } from "vite-plus/test";
import { renderToStaticMarkup } from "react-dom/server";
import { ProviderDriverKind } from "@t3tools/contracts";
import { getTriggerDisplayModelName } from "~/components/chat/providerIconUtils";
import { DraftPortraits, ModelPortrait, Speaker, ThreadPortrait } from "./Portrait";

describe("T3's portrait adapter", () => {
  it("tracks a draft's selections without adding new actions or changing the source list", () => {
    const current = { model: "sample-astra", instanceId: "devReplay" };
    const render = (multiple: readonly (typeof current)[] | null) =>
      renderToStaticMarkup(<DraftPortraits current={current} multiple={multiple} providers={[]} />);
    expect(render(null)).toContain('data-gate-face="astra"');
    expect(render([])).toBe("");
    const selection = ["claude", "sol", "codex", "gemini", "cursor"].map((model) => ({
      ...current,
      model: "sample-" + model,
    }));
    const html = render(selection);
    expect(html).not.toContain("button");
    expect(html).toContain('aria-hidden="true"');
    expect(html).not.toContain('data-gate-face="astra"');
    expect([...html.matchAll(/data-gate-face="(\w+)"/g)].map((m) => m[1])).toEqual([
      "claude",
      "sol",
      "codex",
      "gemini",
    ]);
    expect(html).toContain("+1");
    expect(selection).toHaveLength(5);
  });

  it("does not replace a provider badge, or a provider for which we have no portrait", () => {
    for (const props of [
      { model: "sample-astra", badge: true },
      { model: "custom", badge: false },
    ]) {
      const html = renderToStaticMarkup(
        <ModelPortrait {...props} provider="acp">
          <span>Provider A</span>
        </ModelPortrait>,
      );
      expect(html).toBe("<span>Provider A</span>");
    }
  });

  it("displays the selected model rather than its routing provider in a compact picker", () => {
    const html = renderToStaticMarkup(
      <ModelPortrait model="anthropic/claude-sonnet" provider="antigravity">
        <span>Provider</span>
      </ModelPortrait>,
    );
    expect(html).toContain('data-gate-face="claude"');
    expect(html).toContain('data-gate-crop="small"');
    expect(html).toContain('data-gate-provider-icon=""');
    expect(html).toContain("Provider");
    expect(html).toContain('aria-hidden="true"');
  });

  it("uses the existing hidden heading if a historical run has not loaded", () => {
    const html = renderToStaticMarkup(<Speaker runs={[]} runId="missing" />);
    expect(html).toContain("T3 Code");
    expect(html).not.toContain("gate-face");
  });

  it("does not turn an approval request green just because the row is selected", () => {
    const html = renderToStaticMarkup(
      <ThreadPortrait model="gpt-6.3-sol" provider="codex" status="approval" active />,
    );
    expect(html).toContain('data-gate-face="sol"');
    expect(html).toContain('data-gate-state="waiting"');
  });

  it("keeps meaningful names in the picker and in the model change divider", () => {
    const driver = ProviderDriverKind.make("acp");
    expect(
      getTriggerDisplayModelName({ slug: "sample-claude", name: "Claude · Replay" }, driver),
    ).toBe("Claude · Replay");
    expect(
      getTriggerDisplayModelName(
        { slug: "sample-claude", name: "Claude · Replay", shortName: "· Replay" },
        driver,
      ),
    ).toBe("Claude · Replay");
    expect(
      getTriggerDisplayModelName(
        { slug: "sample", name: "Sample (large)", shortName: "Sample" },
        driver,
      ),
    ).toBe("Sample");
  });
});
