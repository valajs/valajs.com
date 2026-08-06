import { useI18n } from "../lib/useI18n";
import LangSwitcher from "./LangSwitcher";
import Waveform from "./Waveform";
import ChatDemo from "./ChatDemo";
import InstallCommand from "./InstallCommand";
import { Button } from "./ui/button";

// Rendered by both app/pages/index.tsx (default locale, "/") and
// app/pages/[locale]/index.tsx (prefixed locales, e.g. "/fr"). useI18n()
// reads the resolved locale from the request context, so this component
// needs no props — it works correctly regardless of which page renders it.
export default function Landing() {
    const { t, locale } = useI18n();

    return (
        <main className="relative min-h-screen bg-background text-foreground">
            {/* Top bar */}
            <header className="relative z-10 flex items-center justify-between px-6 py-6 sm:px-10">
                <div className="flex items-center gap-2 font-mono text-sm font-medium tracking-tight">
                    <span className="inline-block h-2 w-2 rounded-full bg-primary" />
                    valajs
                </div>
                <nav className="flex items-center gap-5">
                    <a
                        target="_blank"
                        href="https://www.npmjs.com/package/valajs"
                        className="font-mono text-xs tracking-widest text-muted-foreground transition-colors hover:text-foreground"
                    >
                        {t.nav.npm.toUpperCase()}
                    </a>
                    <a
                        target="_blank"
                        href="https://github.com/valajs/valajs"
                        className="font-mono text-xs tracking-widest text-muted-foreground transition-colors hover:text-foreground"
                    >
                        {t.nav.github.toUpperCase()}
                    </a>
                    <LangSwitcher current={locale} />
                </nav>
            </header>

            {/* Hero */}
            <section className="relative overflow-hidden px-6 pb-16 pt-8 sm:px-10 sm:pt-12">
                <div className="grid-backdrop pointer-events-none absolute inset-0 -z-10" />

                <div className="mx-auto max-w-3xl text-center">
                    <p className="mb-5 font-mono text-xs uppercase tracking-[0.3em] text-muted-foreground">
                        {t.hero.eyebrow}
                    </p>

                    <h1
                        className="text-balance text-5xl font-semibold leading-[1.05] tracking-tight sm:text-6xl"
                        style={{ fontFamily: "var(--font-display)" }}
                    >
                        {t.hero.headline}
                    </h1>

                    <p className="mx-auto mt-6 max-w-xl text-balance text-base leading-relaxed text-muted-foreground sm:text-lg">
                        {t.hero.body}
                    </p>

                    <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
                        <Button href="#demo" size="lg">
                            {t.hero.primaryCta}
                        </Button>
                        <Button href="#install" variant="outline" size="lg">
                            {t.hero.secondaryCta}
                        </Button>
                    </div>
                </div>

                <Waveform
                    bars={64}
                    seed={3}
                    state="idle"
                    className="mx-auto mt-14 h-16 w-full max-w-2xl sm:h-20"
                />
            </section>

            {/* Chat demo */}
            <section id="demo" className="scroll-mt-10 px-6 py-14 sm:px-10">
                <div className="mx-auto max-w-xl text-center">
                    <p className="mb-2 font-mono text-xs uppercase tracking-[0.3em] text-muted-foreground">
                        {t.demo.eyebrow}
                    </p>
                    <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl" style={{ fontFamily: "var(--font-display)" }}>
                        {t.demo.title}
                    </h2>
                    <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">
                        {t.demo.body}
                    </p>
                </div>
                <div className="mt-8">
                    <ChatDemo t={t.demo} />
                </div>
                <p className="mx-auto mt-3 max-w-md text-center font-mono text-[11px] text-muted-foreground">
                    {t.demo.caption}
                </p>
            </section>

            {/* Features */}
            <section className="border-y border-border bg-secondary/40 px-6 py-14 sm:px-10">
                <div className="mx-auto grid max-w-4xl gap-8 sm:grid-cols-3">
                    {t.features.items.map((f, i) => (
                        <div key={i}>
                            <p className="font-mono text-xs text-primary">{String(i + 1).padStart(2, "0")}</p>
                            <h3 className="mt-2 font-semibold tracking-tight">{f.title}</h3>
                            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{f.body}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* Install */}
            <section id="install" className="scroll-mt-10 px-6 py-16 sm:px-10">
                <div className="mx-auto flex max-w-xl flex-col items-center text-center">
                    <p className="mb-2 font-mono text-xs uppercase tracking-[0.3em] text-muted-foreground">
                        {t.install.eyebrow}
                    </p>
                    <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl" style={{ fontFamily: "var(--font-display)" }}>
                        {t.install.title}
                    </h2>
                    <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-muted-foreground">
                        {t.install.body}
                    </p>
                    <div className="mt-6">
                        <InstallCommand copyLabel={t.install.copy} copiedLabel={t.install.copied} />
                    </div>
                </div>
            </section>

            <footer className="border-t border-border px-6 py-6 text-center font-mono text-xs text-muted-foreground sm:px-10">
                {t.footer.tagline}
            </footer>
        </main>
    );
}
