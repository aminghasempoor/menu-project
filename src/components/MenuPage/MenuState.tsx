"use client";

import { motion, useReducedMotion } from "framer-motion";
import { RefreshCw, TriangleAlert, Utensils } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/routing";

export default function MenuState({ kind }: { kind: "empty" | "error" }) {
    const t = useTranslations("MenuState");
    const reduce = useReducedMotion();
    const failed = kind === "error";
    const Icon = failed ? TriangleAlert : Utensils;
    const action = "h-12 rounded-full px-6 text-base font-semibold focus-visible:ring-2 motion-reduce:transition-none";

    function retry() {
        const url = new URL(window.location.href);
        url.searchParams.set("retryMenu", "1");
        window.location.replace(url.href);
    }

    return (
        <motion.section
            className="page-gutter flex min-h-[65svh] flex-col items-center justify-center py-16 text-center"
            initial={reduce ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduce ? 0 : 0.3, ease: "easeOut" }}
        >
            <Icon aria-hidden className="mb-5 size-9 text-primary" strokeWidth={1.5} />
            <div role={failed ? "alert" : "status"}>
                <h1 className="section-title">{t(failed ? "error_title" : "empty_title")}</h1>
                <p className="mx-auto mt-3 max-w-md text-base leading-7 text-muted-foreground">
                    {t(failed ? "error_detail" : "empty_detail")}
                </p>
            </div>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
                <Button type="button" className={action} onClick={retry}>
                    <RefreshCw aria-hidden />
                    {t("retry")}
                </Button>
                <Button asChild variant="outline" className={action}>
                    <Link href="/">{t("home")}</Link>
                </Button>
            </div>
        </motion.section>
    );
}
