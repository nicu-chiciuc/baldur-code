import { type ReactNode } from "react";
import { authorFor, faceFor, frameFor, type Face, type Rim } from "./identity";
import type { HandoffTimelineRun } from "@t3tools/client-runtime/handoff";

function Portrait({ face, rim, small }: { face: Face; rim?: Rim | undefined; small?: boolean }) {
  return (
    <span
      className="gate-face"
      aria-hidden="true"
      data-gate-face={face}
      data-gate-state={rim}
      data-gate-crop={small ? "small" : undefined}
    />
  );
}

export function ThreadPortrait({
  model,
  provider,
  status,
  active,
}: {
  model: string;
  provider: string;
  status: string | null | undefined;
  active: boolean;
}) {
  return <Portrait face={faceFor(model, provider)} rim={frameFor(status, active)} />;
}

export function ModelPortrait({
  model,
  provider,
  badge,
  children,
}: {
  model: string;
  provider: string;
  badge?: boolean;
  children: ReactNode;
}) {
  const face = faceFor(model, provider);
  if (badge || face === "unknown") return children;
  return (
    <>
      <Portrait face={face} small />
      <span data-gate-provider-icon="">{children}</span>
    </>
  );
}

export function Speaker({
  runs,
  runId,
}: {
  runs: readonly HandoffTimelineRun[];
  runId: string | null | undefined;
}) {
  const author = authorFor(runs, runId);
  if (!author) return <h3 className="sr-only select-none">T3 Code</h3>;
  return (
    <h3 data-gate-speaker="" className="select-none" title={author.model}>
      <Portrait face={author.face} />
      <span dir="auto">{author.name}</span>
    </h3>
  );
}

interface Selection {
  readonly model: string;
  readonly instanceId: string;
}

/** Draft decoration only. The model picker remains the sole control for these choices. */
export function DraftPortraits({
  current,
  multiple,
  providers,
}: {
  current: Selection | undefined;
  multiple: readonly Selection[] | null;
  providers: readonly { instanceId: string; driverKind: string }[];
}) {
  const selections = multiple ?? (current ? [current] : []);
  if (!selections.length) return null;
  return (
    <div data-gate-draft-portraits="" aria-hidden="true">
      {selections.slice(0, 4).map(({ model, instanceId }) => {
        const provider = providers.find((entry) => entry.instanceId === instanceId);
        return (
          <Portrait
            key={JSON.stringify([instanceId, model])}
            face={faceFor(model, provider?.driverKind ?? instanceId)}
          />
        );
      })}
      {selections.length > 4 && <span>+{selections.length - 4}</span>}
    </div>
  );
}
