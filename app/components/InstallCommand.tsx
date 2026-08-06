"use client";
import { useState } from "react";
import { Check, Copy } from "lucide-react";

const COMMAND = "npm i valajs@latest";

export default function InstallCommand({ copyLabel, copiedLabel }: { copyLabel: string; copiedLabel: string }) {
    const [copied, setCopied] = useState(false);

    async function copy() {
        try {
            await navigator.clipboard.writeText(COMMAND);
            setCopied(true);
            setTimeout(() => setCopied(false), 1600);
        } catch {
            // Clipboard API unavailable — the command is still selectable text.
        }
    }

    return (
        <button
            onClick={copy}
            aria-label={copied ? copiedLabel : copyLabel}
            className="group flex w-full max-w-md items-center justify-between gap-3 rounded-lg border border-border bg-card px-4 py-3 text-left font-mono text-sm transition-colors hover:border-primary/40 sm:w-auto"
        >
            <span>
                <span className="select-none text-muted-foreground">$ </span>
                {COMMAND}
            </span>
            {copied ? (
                <Check className="h-4 w-4 shrink-0 text-primary" />
            ) : (
                <Copy className="h-4 w-4 shrink-0 text-muted-foreground transition-colors group-hover:text-foreground" />
            )}
        </button>
    );
}
