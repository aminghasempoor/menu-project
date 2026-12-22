"use client";

import { useLocale, useTranslations } from "next-intl";
import { ArrowUpRight } from "lucide-react";
import { Link } from "@/i18n/routing";
import type { FoodView } from "@/lib/hooks/useReports";

export function Statistics({ foodViews }: { foodViews: FoodView[] }) {
    const t = useTranslations("LineChart");
    const number = new Intl.NumberFormat(useLocale());
    const top = [...foodViews].sort((a, b) => b.sum - a.sum).slice(0, 5);

    return (
        <section className="min-w-0 rounded-3xl border bg-card p-4 text-card-foreground sm:p-7">
            <h2 className="text-xl font-semibold">{t("staff")}</h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">{t("staffHint")}</p>
            {top.length ? (
                <ol className="my-4 divide-y">
                    {top.map(({ id, name, sum }) => (
                        <li key={id} className="flex items-center justify-between gap-3 py-3">
                            <bdi className="min-w-0 [overflow-wrap:anywhere]">{name}</bdi>
                            <span className="rounded-full bg-secondary px-3 py-1 font-semibold tabular-nums text-secondary-foreground">
                                {number.format(sum)}
                            </span>
                        </li>
                    ))}
                </ol>
            ) : (
                <p className="my-8 text-sm text-muted-foreground">{t("staffEmpty")}</p>
            )}
            <Link
                href="/dashboard/items"
                className="inline-flex min-h-11 items-center gap-2 rounded-lg text-sm font-semibold text-primary hover:underline focus-visible:outline"
            >
                {t("items")}
                <ArrowUpRight aria-hidden className="size-4 rtl:-scale-x-100" />
            </Link>
        </section>
    );
}
