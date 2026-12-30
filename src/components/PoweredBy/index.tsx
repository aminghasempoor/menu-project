"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { useTranslations } from "next-intl";

export default function PoweredBy() {
    const t = useTranslations("MenuFooter");
    const reduce = useReducedMotion();

    return (
        <footer className="page-gutter pb-[max(1.5rem,env(safe-area-inset-bottom))]">
            <motion.div
                className="flex flex-wrap items-center justify-center gap-x-2 border-t pt-5 text-sm text-muted-foreground"
                initial={reduce ? false : { opacity: 0, y: 6 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: reduce ? 0 : 0.3, ease: "easeOut" }}
            >
                <span>{t("credit")}</span>
                <a
                    href="https://menulita.ir"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex min-h-11 items-center gap-1 rounded-lg px-1 text-base font-bold text-primary underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                    <bdi dir="ltr">Menulita</bdi>
                    <ArrowUpRight
                        aria-hidden
                        size={16}
                        className="motion-safe:transition-transform motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:translate-x-0.5"
                    />
                    <span className="sr-only">{t("new_tab")}</span>
                </a>
            </motion.div>
        </footer>
    );
}
