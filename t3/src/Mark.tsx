import type { ReactNode } from "react";

type Mark = "editor" | "add-script" | "script" | "branch" | "compare" | "commit" | "push" | "pull";

/** The caller still owns the label, tooltip, shortcut, hit area and command.
 * Keep its normal icon for light mode, high contrast and unstyled clients. */
export function GateMark({ name, children }: { name: Mark | false; children: ReactNode }) {
  if (!name) return children;
  return (
    <span className="contents" aria-hidden="true" data-gate-mark={name}>
      {children}
    </span>
  );
}
