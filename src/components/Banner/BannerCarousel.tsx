"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";

type Category = { id: string; title: string };

export function BannerCarousel({ categories }: { categories: Category[] }) {
    const t = useTranslations("Categories");
    const rail = useRef<HTMLDivElement>(null);
    const [activeId, setActiveId] = useState(categories[0]?.id);

    useEffect(() => {
        const sections = categories
            .map(({ id }) => document.getElementById(id))
            .filter((section): section is HTMLElement => section !== null);
        if (!sections.length) return;

        let frame = 0;
        const update = () => {
            frame = 0;
            const margin = parseFloat(getComputedStyle(sections[0]).scrollMarginTop) || 0;
            let first = 0;
            let last = sections.length - 1;
            // Find the last heading above the same line used by category jumps.
            while (first < last) {
                const mid = Math.ceil((first + last) / 2);
                if (sections[mid].getBoundingClientRect().top <= margin + 2) first = mid;
                else last = mid - 1;
            }
            const atEnd =
                window.scrollY > 0 && window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 1;
            setActiveId(sections[atEnd ? sections.length - 1 : first].id);
        };
        const schedule = () => {
            if (!frame) frame = requestAnimationFrame(update);
        };
        const observer = new ResizeObserver(schedule);
        sections.forEach((section) => observer.observe(section));
        window.addEventListener("scroll", schedule, { passive: true });
        window.addEventListener("resize", schedule);
        update();
        return () => {
            observer.disconnect();
            window.removeEventListener("scroll", schedule);
            window.removeEventListener("resize", schedule);
            cancelAnimationFrame(frame);
        };
    }, [categories]);

    useEffect(() => {
        const row = rail.current;
        const button = row?.querySelector<HTMLButtonElement>('[aria-current="location"]');
        if (!row || !button) return;
        const reveal = (behavior: ScrollBehavior) => {
            const bounds = row.getBoundingClientRect();
            const item = button.getBoundingClientRect();
            if (item.left >= bounds.left && item.right <= bounds.right) return;

            // Keep the current category visible without moving the page or changing focus.
            row.scrollBy({
                left: item.left + item.width / 2 - bounds.left - bounds.width / 2,
                behavior,
            });
        };

        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        reveal(reduce ? "instant" : "smooth");

        let width = row.clientWidth;
        const observer = new ResizeObserver(() => {
            if (width === row.clientWidth) return;
            width = row.clientWidth;
            reveal("instant");
        });
        observer.observe(row);
        return () => observer.disconnect();
    }, [activeId, categories]);

    return (
        <nav
            aria-label={t("title")}
            className="sticky top-0 z-20 mb-6 border-b border-border bg-background/95 text-foreground backdrop-blur-md"
        >
            <div
                ref={rail}
                className="page-gutter flex gap-2 overflow-x-auto overscroll-x-contain py-3 [scrollbar-width:thin]"
            >
                {categories.map(({ id, title }, index) => (
                    <button
                        key={id}
                        type="button"
                        title={title}
                        aria-controls={id}
                        aria-current={activeId === id ? "location" : undefined}
                        onClick={() => {
                            const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
                            document.getElementById(id)?.scrollIntoView({
                                behavior: reduce ? "instant" : "smooth",
                                block: "start",
                            });
                        }}
                        className="aria-[current=location]:border-primary aria-[current=location]:bg-primary aria-[current=location]:text-primary-foreground inline-flex min-h-11 max-w-full shrink-0 items-center gap-2.5 whitespace-nowrap rounded-full border border-border bg-card px-4 font-bold hover:border-primary hover:bg-accent hover:text-accent-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary motion-safe:transition-colors"
                    >
                        <span aria-hidden className="shrink-0 text-xs tabular-nums opacity-80">
                            {String(index + 1).padStart(2, "0")}
                        </span>
                        <bdi className="truncate">{title}</bdi>
                    </button>
                ))}
            </div>
        </nav>
    );
}
