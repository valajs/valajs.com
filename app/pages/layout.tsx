import { useHtml } from "nukejs";
import React from "react";

export default function RootLayout({ children }: { children: React.ReactNode }) {
    useHtml({
        link: [
            { rel: "icon", href: "/favicon.ico" },
            { rel: "stylesheet", href: "/styles.css" },
            { rel: "preconnect", href: "https://fonts.googleapis.com" },
            { rel: "preconnect", href: "https://fonts.gstatic.com" },
            {
                rel: "stylesheet",
                href: "https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=Inter:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500&display=swap",
            },
        ],
        meta: [{ name: "theme-color", content: "#fbfbf9" }],
    });

    return <>{children}</>;
}
