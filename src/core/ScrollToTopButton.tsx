"use client";
import { Button } from "@/components/ui/button";
import { ArrowUp } from "lucide-react";
import { useTranslations } from "next-intl";

export const ScrollToTopButton = () => {
    const t = useTranslations("ScrollToTopButton");

    const scrollToTop = () => {
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        window.scrollTo({
            top: 0,
            behavior: reduce ? "instant" : "smooth",
        });
    };

    return (
        <Button
            onClick={scrollToTop}
            type="button"
            variant="outline"
            className="h-12 w-full rounded-full px-6 text-base font-semibold focus-visible:ring-2 focus-visible:ring-offset-2 motion-reduce:transition-none"
        >
            {t("title")}
            <ArrowUp aria-hidden />
        </Button>
    );
};
