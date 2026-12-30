import { PlayIcon } from "lucide-react";
import { useState } from "react";
import { SettingsRow } from "../components/settings/settingsLayout";
import { Button } from "../components/ui/button";
import {
  Select,
  SelectGroup,
  SelectGroupLabel,
  SelectItem,
  SelectPopup,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import { getClientSettings } from "../hooks/useSettings";
import { useRenderedAppearance } from "../hooks/useTheme";
import {
  hasNotificationSound,
  playNotificationSound,
  unlockNotificationAudio,
} from "../threadNotifications";
import { type AlertKind, type Cue, gameSounds, isCue, saveCue, selectedCue } from "./cues";

const label = (cue: Cue) =>
  cue === "silent" ? "Silent" : cue === "original" ? "T3 Code" : gameSounds[cue].label;

function CueRow({ kind, title }: { kind: AlertKind; title: string }) {
  const [cue, setCue] = useState(() => selectedCue(kind));
  return (
    <SettingsRow
      title={title}
      devicePreference
      control={
        <div className="flex w-full min-w-0 items-center gap-2 sm:w-56">
          <Select
            value={cue}
            onValueChange={(value) => {
              if (!isCue(value)) return;
              saveCue(kind, value);
              setCue(value);
            }}
          >
            <SelectTrigger size="sm" className="min-w-0 flex-1" aria-label={title + " sound"}>
              <SelectValue>{label(cue)}</SelectValue>
            </SelectTrigger>
            <SelectPopup align="end" alignItemWithTrigger={false}>
              <SelectGroup>
                <SelectGroupLabel>Baldur’s Gate</SelectGroupLabel>
                {Object.entries(gameSounds).map(([id, sound]) => (
                  <SelectItem key={id} value={id}>
                    {sound.label}
                  </SelectItem>
                ))}
              </SelectGroup>
              <SelectSeparator />
              <SelectItem value="original">T3 Code</SelectItem>
              <SelectItem value="silent">Silent</SelectItem>
            </SelectPopup>
          </Select>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            data-gate-mark="play"
            aria-label={"Preview " + title.toLowerCase() + " sound"}
            disabled={cue === "silent"}
            onClick={() => {
              unlockNotificationAudio();
              void playNotificationSound(kind, () =>
                hasNotificationSound(getClientSettings().notificationMode),
              );
            }}
          >
            <PlayIcon aria-hidden="true" />
          </Button>
        </div>
      }
    />
  );
}

export function GateNotificationSounds({
  mode,
}: {
  mode: Parameters<typeof hasNotificationSound>[0];
}) {
  const appearance = useRenderedAppearance();
  if (
    appearance !== "dark" ||
    !hasNotificationSound(mode) ||
    typeof document === "undefined" ||
    !document.body?.classList.contains("gate-pointers")
  )
    return null;
  return (
    <>
      <CueRow kind="completion" title="Thread finished" />
      <CueRow kind="input" title="Needs attention" />
    </>
  );
}
