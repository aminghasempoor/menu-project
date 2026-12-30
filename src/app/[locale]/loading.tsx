"use client";

import { useTranslations } from "next-intl";
import { usePathname } from "@/i18n/routing";
import PageStatus from "@/core/PageStatus";

export default function Loading() {
    const t = useTranslations("FirstPage");

    const pathname = usePathname();
    if (pathname !== "/") return <PageStatus label={t("loading")} />;

    return (
        <div
            role="status"
            className="page-gutter flex min-h-svh flex-col items-center justify-end gap-8 bg-[#171311] pb-8 pt-16"
        >
            <span className="sr-only">{t("loading")}</span>
            <div aria-hidden className="mb-36 h-24 w-1/2 max-w-xs rounded-3xl bg-white/10 motion-safe:animate-pulse" />
            <div
                aria-hidden
                className="flex w-full max-w-sm flex-col gap-3 motion-safe:animate-pulse sm:max-w-xl sm:flex-row"
            >
                <div className="h-14 flex-auto rounded-full bg-white/20" />
                <div className="h-14 flex-auto rounded-full border border-white/30" />
            </div>
            <div aria-hidden className="h-14 w-full border-t border-white/20 pt-4">
                <div className="mx-auto h-4 w-1/2 max-w-xs rounded-full bg-white/10 motion-safe:animate-pulse" />
            </div>
        </div>
    );
}
