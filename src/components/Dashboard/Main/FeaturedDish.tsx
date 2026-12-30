"use client";

import { useState } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight, Star } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/routing";
import useFoods from "@/lib/hooks/useFoods";

export default function FeaturedDish() {
    const t = useTranslations("DashboardMenu");
    const locale = useLocale();
    const { foods, loadingFoods, errorFoods, mutateFoods } = useFoods();
    const [index, setIndex] = useState(0);
    const [failed, setFailed] = useState<number[]>([]);
    const dishes = foods.filter((food) => food.is_recommended);
    const current = index < dishes.length ? index : 0;
    const dish = dishes[current];
    const control =
        "grid size-11 place-items-center rounded-full border border-white/60 bg-black/50 hover:bg-black/80 focus-visible:outline";

    if (loadingFoods)
        return (
            <div
                role="status"
                className="mt-4 flex min-h-64 flex-col justify-between rounded-3xl border bg-card p-5 sm:p-8"
            >
                <span className="sr-only">{t("loading")}</span>
                <div className="h-5 w-1/3 rounded-full bg-muted motion-safe:animate-pulse" />
                <div className="space-y-3 motion-safe:animate-pulse">
                    <div className="h-4 w-1/4 rounded-full bg-muted" />
                    <div className="h-8 w-2/3 rounded-xl bg-muted" />
                </div>
            </div>
        );
    if (errorFoods) {
        return (
            <div className="mt-4 rounded-3xl border bg-card p-5">
                <p role="alert">{t("error")}</p>
                <button
                    className="mt-3 min-h-11 rounded-full bg-primary px-5 text-primary-foreground"
                    onClick={() => void mutateFoods()}
                >
                    {t("retry")}
                </button>
            </div>
        );
    }

    return (
        <article className="relative isolate mt-4 flex min-h-64 flex-col justify-between gap-10 overflow-hidden rounded-3xl bg-stone-950 p-5 text-white sm:p-8">
            {dish?.image && !failed.includes(dish.id) && (
                <Image
                    key={dish.id}
                    src={dish.image}
                    alt=""
                    unoptimized
                    fill
                    className="-z-20 object-cover motion-safe:animate-in motion-safe:fade-in motion-safe:[animation-duration:400ms]"
                    onError={() => setFailed((ids) => [...ids, dish.id])}
                />
            )}
            <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/95 via-black/60 to-black/65" />
            <h2 className="flex items-center gap-2 font-semibold">
                <Star aria-hidden className="size-5" />
                {t("featured")}
            </h2>
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div className="min-w-0 [overflow-wrap:anywhere]" aria-live="polite" aria-atomic="true">
                    {dish ? (
                        <>
                            <bdi className="text-sm">{dish.username}</bdi>
                            <h3 className="mt-1 font-serif text-3xl rtl:font-doran">
                                <bdi>{locale === "en" ? dish.name?.trim() || dish.name_fa : dish.name_fa}</bdi>
                            </h3>
                        </>
                    ) : (
                        <p>{t("empty")}</p>
                    )}
                    <Link
                        href="/dashboard/items"
                        className="mt-2 inline-flex min-h-11 items-center rounded-full bg-background px-5 text-sm font-semibold text-foreground focus-visible:outline"
                    >
                        {t("manage")}
                    </Link>
                </div>
                {dishes.length > 1 && (
                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            className={control}
                            aria-label={t("previous")}
                            onClick={() => setIndex((current + dishes.length - 1) % dishes.length)}
                        >
                            <ArrowLeft aria-hidden className="size-5 rtl:rotate-180" />
                        </button>
                        <button
                            type="button"
                            className={control}
                            aria-label={t("next")}
                            onClick={() => setIndex((current + 1) % dishes.length)}
                        >
                            <ArrowRight aria-hidden className="size-5 rtl:rotate-180" />
                        </button>
                    </div>
                )}
            </div>
        </article>
    );
}
