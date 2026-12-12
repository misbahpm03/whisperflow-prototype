"use client";

import { useId, useState } from "react";
import {
  field,
  Locked,
  Panel,
  saved,
  Switch,
} from "@/components/settings/parts";
import { effectiveSettings } from "@/lib/policy";
import { Button } from "@/components/ui/button";
import { LISTEN_APPS } from "@/lib/mock/settings";
import { useAccount, useAppStore } from "@/lib/store";

// PRV-01 training switch, PRV-04 never-listen list, and a reset for the Prompt Mode consent (step 4).
export function PrivacyPanel() {
  const account = useAccount();
  const updateSettings = useAppStore((s) => s.updateSettings);
  const setPromptConsent = useAppStore((s) => s.setPromptConsent);
  // ADM-03: team policies win; locked items show why instead of a control
  const { settings: eff, locks } = effectiveSettings(account!);
  const { training, neverListen } = eff;
  const { promptConsent } = account!.settings;
  const addable = LISTEN_APPS.filter((a) => !neverListen.includes(a.id));
  const [pick, setPick] = useState("");
  const id = useId();
  const label = (appId: string) =>
    LISTEN_APPS.find((a) => a.id === appId)?.label ?? appId;

  return (
    <div className="space-y-6">
      <Panel title="Privacy">
        {locks.training ? (
          <Locked
            label="Help improve WhisperFlow with my audio and text"
            value="Off"
            team={locks.teamName}
          />
        ) : (
          <Switch
            label="Help improve WhisperFlow with my audio and text"
            note="Off by default. We never train on your words unless you turn this on. Each data receipt shows what this switch was set to."
            checked={training}
            onChange={(on) => {
              updateSettings(() => ({ training: on }));
              saved(
                on
                  ? "Your audio and text can help improve WhisperFlow."
                  : "We won't train on your words.",
              );
            }}
          />
        )}
      </Panel>

      <Panel
        title="Never listen in these apps"
        intro="In these apps WhisperFlow doesn't record, doesn't read any context and doesn't insert anything."
      >
        <ul className="divide-y divide-line">
          {neverListen.map((a) => (
            <li
              key={a}
              className="flex items-center justify-between gap-3 py-2"
            >
              <span className="font-medium text-ink">{label(a)}</span>
              {locks.apps.includes(a) ? (
                <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
                  <svg
                    aria-hidden
                    viewBox="0 0 16 16"
                    className="size-3.5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                  >
                    <rect x="3" y="7" width="10" height="7" rx="1.5" />
                    <path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" />
                  </svg>
                  Set by your team admin
                </span>
              ) : (
                <Button
                  type="button"
                  variant="quiet"
                  className="h-11 px-4"
                  aria-label={`Remove ${label(a)}`}
                  onClick={() => {
                    updateSettings((s) => ({
                      neverListen: s.neverListen.filter((x) => x !== a),
                    }));
                    saved(`WhisperFlow listens in ${label(a)} again.`);
                  }}
                >
                  Remove
                </Button>
              )}
            </li>
          ))}
          {neverListen.length === 0 && (
            <li className="py-2 text-sm text-muted-foreground">No apps yet.</li>
          )}
        </ul>
        {addable.length > 0 && (
          <form
            className="mt-4 flex flex-wrap items-end gap-3"
            onSubmit={(e) => {
              e.preventDefault();
              const a = pick || addable[0].id;
              updateSettings((s) => ({ neverListen: [...s.neverListen, a] }));
              setPick("");
              saved(`WhisperFlow won't listen in ${label(a)}.`);
            }}
          >
            <div className="min-w-48 flex-1 sm:flex-none">
              <label htmlFor={id} className="text-sm font-medium text-ink">
                App
              </label>
              <select
                id={id}
                value={pick || addable[0].id}
                onChange={(e) => setPick(e.target.value)}
                className={`${field} mt-1.5`}
              >
                {addable.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.label}
                  </option>
                ))}
              </select>
            </div>
            <Button type="submit" className="h-12 px-5">
              Add app
            </Button>
          </form>
        )}
      </Panel>

      <Panel
        title="Prompt Mode consent"
        intro={
          promptConsent === "unset"
            ? "You haven't answered yet. Prompt Mode asks before it reads your editor."
            : `You chose ${promptConsent === "allowed" ? "to let Prompt Mode read file names and the open file" : "not to share context"}. Reset it and Prompt Mode asks again next time.`
        }
      >
        <Button
          type="button"
          variant="quiet"
          className="h-11 px-5"
          disabled={promptConsent === "unset"}
          onClick={() => {
            setPromptConsent("unset");
            saved("Prompt Mode will ask again.");
          }}
        >
          Reset Prompt Mode consent
        </Button>
      </Panel>
    </div>
  );
}
