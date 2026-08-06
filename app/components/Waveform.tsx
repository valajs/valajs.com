import type { CSSProperties } from "react";

// A bar waveform used two ways on this page:
//  - in the hero, ambient/idle — always breathing, low amplitude
//  - in the chat demo, state-driven — amplitude + speed change with
//    "listening" / "thinking" / "speaking" so the visual tracks the copy
//
// Heights are generated with a seeded PRNG (not Math.random()) so server
// and client render the identical markup — this is SSR'd by NukeJS.

export type WaveState = "idle" | "listening" | "thinking" | "speaking";

function seededHeights(count: number, seed: number): number[] {
    let s = seed;
    const next = () => {
        s = (s * 1103515245 + 12345) & 0x7fffffff;
        return (s % 1000) / 1000;
    };
    return Array.from({ length: count }, () => 0.25 + next() * 0.75);
}

const STATE_CONFIG: Record<WaveState, { min: number; max: number; speed: number; opacity: string }> = {
    idle: { min: 0.18, max: 0.55, speed: 2.6, opacity: "opacity-40" },
    listening: { min: 0.25, max: 1, speed: 0.9, opacity: "opacity-100" },
    thinking: { min: 0.15, max: 0.4, speed: 1.1, opacity: "opacity-60" },
    speaking: { min: 0.3, max: 1, speed: 0.55, opacity: "opacity-100" },
};

export default function Waveform({
    bars = 48,
    seed = 7,
    state = "idle",
    className = "",
    barClassName = "bg-primary",
}: {
    bars?: number;
    seed?: number;
    state?: WaveState;
    className?: string;
    barClassName?: string;
}) {
    const heights = seededHeights(bars, seed);
    const cfg = STATE_CONFIG[state];

    return (
        <div
            className={`flex items-center justify-center gap-[3px] ${className}`}
            role="img"
            aria-label={`Audio waveform, ${state}`}
        >
            {heights.map((h, i) => (
                <span
                    key={i}
                    className={`wave-bar w-[3px] rounded-full ${barClassName} ${cfg.opacity}`}
                    style={
                        {
                            height: "100%",
                            "--wv-min": cfg.min * (0.6 + h * 0.4),
                            "--wv-max": cfg.max * h,
                            "--wv-delay": `${(i % 12) * (cfg.speed / 14)}s`,
                            animationDuration: `${cfg.speed}s`,
                        } as CSSProperties
                    }
                />
            ))}
        </div>
    );
}
