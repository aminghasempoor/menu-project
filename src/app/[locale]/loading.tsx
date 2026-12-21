"use client";

import { useTranslations } from "next-intl";
import { Utensils } from "lucide-react";

export default function Loading() {
    const t = useTranslations("FirstPage");

    return (
        <div
            role="status"
            className="page-gutter flex min-h-svh flex-col items-center justify-center gap-5 bg-background"
        >
            <Utensils aria-hidden className="size-10 text-primary motion-safe:animate-pulse" strokeWidth={1.5} />
            <p className="text-center text-lg font-semibold text-foreground">{t("loading")}</p>
        </div>
    );
}
