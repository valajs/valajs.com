"use client";
import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { Mic, Send, RotateCcw } from "lucide-react";
import type { ValaAgent, AgentStage, ModelLoadEvent } from "valajs";
import type { Translations } from "../lib/useI18n";

type Turn = { role: "user" | "assistant"; text: string };
type LoadProgress = Partial<Record<ModelLoadEvent["source"], number>>;

const SOURCES: ModelLoadEvent["source"][] = ["stt", "llm", "tts"];

export default function ChatDemo({ t }: { t: Translations["demo"] }) {
    const [started, setStarted] = useState(false);
    const [stage, setStage] = useState<AgentStage>("idle");
    const [progress, setProgress] = useState<LoadProgress>({});
    const [partial, setPartial] = useState("");
    const [turns, setTurns] = useState<Turn[]>([]);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);
    const [inputText, setInputText] = useState("");

    const agentRef = useRef<ValaAgent | null>(null);
    const hideNextUserTurnRef = useRef(false);
    const pendingTypedTextsRef = useRef<string[]>([]);

    // Tear down the agent (mic, workers, playback) on unmount.
    useEffect(() => {
        return () => {
            agentRef.current?.destroy();
        };
    }, []);

    async function start() {
        if (started) return;
        setStarted(true);
        setErrorMsg(null);
        setTurns([]);
        setPartial("");
        setProgress({});

        // valajs touches the mic and Worker/AudioContext APIs, so it's
        // created lazily here (client-side, on user interaction) rather
        // than eagerly in an effect — this component runs in the browser
        // only, since it's a "use client" component.
        const { ValaAgent } = await import("valajs");

        const agent = new ValaAgent({
            systemPrompt:
                "You are the valajs demo agent embedded on the valajs landing page. " +
                "Keep replies to 1-2 short, friendly sentences.",
            maxTokens: 80,
            onStageChange: setStage,
            onModelLoadProgress: ({ source, fraction }) =>
                setProgress((prev) => ({ ...prev, [source]: fraction })),
            onPartialTranscript: setPartial,
            onUserTurn: (text) => {
                setPartial("");
                if (hideNextUserTurnRef.current) {
                    // The kickoff prompt that opens the conversation — real
                    // input to the model (so the reply is genuinely
                    // generated and spoken), but not something the user
                    // actually typed, so it's not shown as their turn.
                    hideNextUserTurnRef.current = false;
                    return;
                }
                // Typed messages are already drawn immediately in
                // sendMessage() (voice turns aren't, since there's no
                // transcript to show until this callback fires) — so if
                // this is the agent echoing a typed message back, skip
                // adding it again instead of showing it twice.
                const pending = pendingTypedTextsRef.current;
                const idx = pending.indexOf(text);
                if (idx !== -1) {
                    pending.splice(idx, 1);
                    return;
                }
                setTurns((prev) => [...prev, { role: "user", text }]);
            },
            onAssistantSentence: (sentence) => {
                setTurns((prev) => {
                    const last = prev[prev.length - 1];
                    if (last?.role === "assistant") {
                        return [
                            ...prev.slice(0, -1),
                            { role: "assistant", text: `${last.text} ${sentence}` },
                        ];
                    }
                    return [...prev, { role: "assistant", text: sentence }];
                });
            },
            onError: (err, context) => {
                setErrorMsg(`${context}: ${err.message}`);
            },
        });

        agentRef.current = agent;

        await agent.warmup(); // downloads/loads STT + LLM + TTS
        await agent.startListening(); // opens the mic, always-listening from here on

        // Vala opens the conversation. There's no "just speak this" method
        // in the valajs API — sendText() is the only way to make the LLM
        // (and therefore TTS) produce real, spoken output — so the greeting
        // is a real model turn, kicked off with a hidden instruction rather
        // than a real user message.
        hideNextUserTurnRef.current = true;
        agent.sendText(t.greeting);
    }

    function sendMessage(e: FormEvent) {
        e.preventDefault();
        const text = inputText.trim();
        if (!text || !agentRef.current) return;
        // Show it the instant it's sent — don't wait for the agent to
        // echo it back via onUserTurn, which only happens once the reply
        // pipeline has already kicked off.
        pendingTypedTextsRef.current.push(text);
        setTurns((prev) => [...prev, { role: "user", text }]);
        setInputText("");
        agentRef.current.sendText(text);
    }

    function reset() {
        agentRef.current?.destroy();
        agentRef.current = null;
        hideNextUserTurnRef.current = false;
        pendingTypedTextsRef.current = [];
        setStarted(false);
        setStage("idle");
        setProgress({});
        setPartial("");
        setTurns([]);
        setErrorMsg(null);
        setInputText("");
    }

    const overallFraction =
        SOURCES.reduce((sum, s) => sum + (progress[s] ?? 0), 0) / SOURCES.length;

    const canType = started && stage !== "connecting";

    return (
        <div className="mx-auto w-full max-w-xl rounded-xl border border-border bg-card shadow-sm">
            {/* Window chrome */}
            <div className="flex items-center justify-between border-b border-border px-4 py-3">
                <div className="flex items-center gap-2 font-mono text-xs text-muted-foreground">
                    <span
                        className={`inline-block h-1.5 w-1.5 rounded-full ${
                            stage === "idle" ? "bg-muted-foreground/40" : "bg-primary"
                        }`}
                    />
                    {t.stageLabel[stage] ?? stage}
                </div>
                <div className="flex items-center gap-3">
                    <span className="font-mono text-[11px] text-muted-foreground">{t.badge}</span>
                    {started && (
                        <button
                            onClick={reset}
                            aria-label={t.replayCta}
                            title={t.replayCta}
                            className="text-muted-foreground transition-colors hover:text-foreground"
                        >
                            <RotateCcw className="h-3.5 w-3.5" />
                        </button>
                    )}
                </div>
            </div>

            {/* Body */}
            <div className="flex min-h-[220px] flex-col gap-3 px-4 py-5">
                {!started && (
                    <p className="my-auto text-center text-sm text-muted-foreground">{t.prompt}</p>
                )}

                {stage === "connecting" && (
                    <div className="my-auto flex flex-col items-center gap-3 px-4">
                        <p className="text-sm text-muted-foreground">{t.loadingLabel}</p>
                        <div className="h-1.5 w-full max-w-xs overflow-hidden rounded-full bg-secondary">
                            <div
                                className="h-full rounded-full bg-primary transition-[width] duration-300 ease-out"
                                style={{ width: `${Math.round(overallFraction * 100)}%` }}
                            />
                        </div>
                        <div className="flex gap-4 font-mono text-[11px] text-muted-foreground">
                            {SOURCES.map((s) => (
                                <span key={s}>
                                    {s.toUpperCase()} {Math.round((progress[s] ?? 0) * 100)}%
                                </span>
                            ))}
                        </div>
                    </div>
                )}

                {errorMsg && (
                    <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 font-mono text-xs text-destructive">
                        {errorMsg}
                    </p>
                )}

                {turns.map((turn, i) =>
                    turn.role === "user" ? (
                        <div
                            key={i}
                            className="ml-auto max-w-[85%] rounded-lg rounded-tr-sm bg-secondary px-3 py-2 text-sm"
                        >
                            {turn.text}
                        </div>
                    ) : (
                        <div
                            key={i}
                            className="mr-auto max-w-[85%] rounded-lg rounded-tl-sm bg-accent px-3 py-2 text-sm text-accent-foreground"
                        >
                            {turn.text}
                        </div>
                    ),
                )}

                {partial && (
                    <div className="ml-auto max-w-[85%] rounded-lg rounded-tr-sm bg-secondary px-3 py-2 text-sm text-muted-foreground">
                        {partial}
                        <span className="ml-1 inline-block w-1.5 animate-pulse text-primary">▌</span>
                    </div>
                )}

                {stage === "thinking" && (
                    <div className="flex items-center gap-1 rounded-lg rounded-tl-sm bg-accent px-3 py-2 text-sm text-accent-foreground">
                        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-current [animation-delay:-0.2s]" />
                        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-current [animation-delay:-0.1s]" />
                        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-current" />
                    </div>
                )}
            </div>

            {/* Controls */}
            <div className="border-t border-border px-4 py-3">
                {!started ? (
                    <button
                        onClick={start}
                        className="inline-flex w-full items-center justify-center gap-1.5 rounded-md bg-primary px-3 py-2 font-mono text-xs text-primary-foreground transition-opacity hover:opacity-90"
                    >
                        <Mic className="h-3.5 w-3.5" />
                        {t.tryCta}
                    </button>
                ) : (
                    <form onSubmit={sendMessage} className="flex items-center gap-2">
                        <input
                            type="text"
                            value={inputText}
                            onChange={(e) => setInputText(e.target.value)}
                            placeholder={t.inputPlaceholder}
                            disabled={!canType}
                            className="flex-1 rounded-md border border-border bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
                        />
                        <button
                            type="submit"
                            disabled={!canType || !inputText.trim()}
                            aria-label={t.sendCta}
                            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-primary text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
                        >
                            <Send className="h-3.5 w-3.5" />
                        </button>
                    </form>
                )}
            </div>
        </div>
    );
}