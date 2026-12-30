import { NextIntlClientProvider } from "next-intl";
import { getMessages } from "next-intl/server";
import { notFound } from "next/navigation";
import "../globals.css";
import "../palettes.css";
import React from "react";
import { ThemeProvider } from "@/core/theme-provider";
import { Toaster } from "@/components/ui/toaster";
import { SpeedInsights } from "@vercel/speed-insights/next";
import localFont from "next/font/local";
import InitUser from "@/lib/utils/InitUser";
import NextTopLoader from "nextjs-toploader";
import { palettes, paletteStorageKey } from "@/lib/utils/palettes";

const initialAppearance = `(() => {
    try {
        const root = document.documentElement;
        const palette = localStorage.getItem(${JSON.stringify(paletteStorageKey)});
        if (${JSON.stringify(palettes)}.includes(palette)) root.dataset.palette = palette;
        const theme = localStorage.getItem("theme");
        if (theme === "dark" || (theme === "system" && matchMedia("(prefers-color-scheme: dark)").matches)) {
            root.classList.add("dark");
        }
    } catch {
        // Storage may be unavailable. Keep the default appearance.
    }
})();`;

const pinar = localFont({
    src: "../../fonts/Pinar-Regular.woff2",
    display: "swap",
    variable: "--font-pinar",
});

const doran = localFont({
    src: "../../fonts/Doran-Medium.woff2",
    display: "swap",
    variable: "--font-doran",
});

interface LocaleLayoutProps {
    params: Promise<{
        locale: string;
    }>;
    children: React.ReactNode;
}
export const metadata = {
    title: {
        template: "%s | منولیتا",
        default: "منولیتا",
    },
};

export default async function LocaleLayout(props: LocaleLayoutProps) {
    const { locale } = await props.params;
    let isRtl;
    let messages;
    try {
        messages = await getMessages();
        isRtl = locale === "fa";
    } catch (e) {
        console.log(e);
        notFound();
    }

    return (
        <html
            className={`bg-background ${pinar.variable} ${doran.variable}`}
            lang={locale}
            dir={isRtl ? "rtl" : "ltr"}
            suppressHydrationWarning
        >
            <head>
                <script dangerouslySetInnerHTML={{ __html: initialAppearance }} />
            </head>
            <body className={`font-doran ${isRtl ? "fa_num" : ""}`}>
                <NextTopLoader color="#283618" />
                <NextIntlClientProvider messages={messages}>
                    <ThemeProvider
                        attribute="class"
                        defaultTheme="light"
                        enableSystem
                        disableTransitionOnChange
                        value={{
                            light: "light",
                            dark: "dark",
                        }}
                    >
                        <InitUser />
                        <main>{props.children}</main>
                        <Toaster />
                    </ThemeProvider>
                </NextIntlClientProvider>
                <SpeedInsights />
            </body>
        </html>
    );
}
