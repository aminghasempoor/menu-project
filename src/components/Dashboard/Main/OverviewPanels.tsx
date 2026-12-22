"use client";

import Image from "next/image";
import { useState } from "react";
import { ArrowUpRight, Star, Utensils } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/routing";
import useFoods from "@/lib/hooks/useFoods";
import { useDashboardReviews } from "@/lib/hooks/useDashboardReviews";

function Heading({ title, href }: { title: string; href: string }) {
    const t = useTranslations("Overview");
    return (
        <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xl font-semibold">{title}</h2>
            <Link
                href={href}
                aria-label={t("viewSection", { title })}
                className="inline-flex min-h-11 items-center gap-1 rounded-lg text-sm font-semibold text-primary focus-visible:outline hover:underline"
            >
                {t("all")}
                <ArrowUpRight aria-hidden className="size-4 rtl:-scale-x-100" />
            </Link>
        </div>
    );
}

function PanelStatus({ retry, photos = false }: { retry?: () => void; photos?: boolean }) {
    const t = useTranslations("Overview");
    if (!retry)
        return (
            <div role="status" className="divide-y">
                <span className="sr-only">{t("loading")}</span>
                {[0, 1, 2].map((id) => (
                    <div key={id} aria-hidden className="flex items-center gap-3 py-4 motion-safe:animate-pulse">
                        {photos && <div className="size-14 rounded-2xl bg-muted" />}
                        <div className="flex-1 space-y-3">
                            <div className="h-4 w-1/2 rounded-full bg-muted" />
                            <div className="h-3 w-3/4 rounded-full bg-muted" />
                        </div>
                    </div>
                ))}
            </div>
        );
    return (
        <div className="py-4">
            <p role="alert">{t("error")}</p>
            <button
                type="button"
                className="mt-3 min-h-11 rounded-full bg-primary px-4 text-primary-foreground"
                onClick={retry}
            >
                {t("retry")}
            </button>
        </div>
    );
}

function Thumbnail({ src }: { src: string }) {
    const [failed, setFailed] = useState(false);
    return (
        <span className="grid size-14 shrink-0 place-items-center overflow-hidden rounded-2xl bg-muted">
            {src && !failed ? (
                <Image
                    src={src}
                    width={56}
                    height={56}
                    unoptimized
                    alt=""
                    className="size-full object-cover"
                    onError={() => setFailed(true)}
                />
            ) : (
                <Utensils aria-hidden className="size-5 text-muted-foreground" />
            )}
        </span>
    );
}

function MenuPreview() {
    const locale = useLocale();
    const t = useTranslations("Overview");
    const { foods, loadingFoods, errorFoods, mutateFoods } = useFoods();
    if (errorFoods) return <PanelStatus retry={() => void mutateFoods()} />;
    if (loadingFoods) return <PanelStatus photos />;
    if (!foods.length) return <p className="py-6 text-muted-foreground">{t("noItems")}</p>;

    return (
        <ul className="divide-y">
            {foods.slice(0, 3).map((food) => (
                <li key={food.id} className="flex items-center gap-3 py-4">
                    <Thumbnail key={food.image} src={food.image} />
                    <div className="min-w-0 flex-1 [overflow-wrap:anywhere]">
                        <bdi className="line-clamp-2 font-semibold">
                            {locale === "en" ? food.name?.trim() || food.name_fa : food.name_fa}
                        </bdi>
                        <bdi className="block truncate text-sm text-muted-foreground">{food.username}</bdi>
                    </div>
                    {food.is_recommended && (
                        <Star aria-label={t("featured")} className="size-5 shrink-0 fill-current text-primary" />
                    )}
                </li>
            ))}
        </ul>
    );
}

function ReviewPreview() {
    const t = useTranslations("Overview");
    const locale = useLocale();
    const { data = [], error, isLoading, mutate } = useDashboardReviews();
    if (error) return <PanelStatus retry={() => void mutate()} />;
    if (isLoading) return <PanelStatus />;
    const reviews = data.filter(({ stars }) => Number.isInteger(stars) && stars >= 1 && stars <= 5);
    if (!reviews.length) return <p className="py-6 text-muted-foreground">{t("noReviews")}</p>;
    const average = reviews.reduce((sum, review) => sum + review.stars, 0) / reviews.length;
    return (
        <>
            <div className="my-3 flex flex-wrap items-center gap-2">
                <Star aria-hidden className="size-5 fill-current text-primary" />
                <strong className="text-3xl tabular-nums">
                    {average.toLocaleString(locale, { maximumFractionDigits: 1 })}
                </strong>
                <span className="text-sm text-muted-foreground">{t("count", { count: reviews.length })}</span>
            </div>
            <ul className="divide-y">
                {reviews.slice(0, 2).map((review) => (
                    <li key={review.id} className="py-3 [overflow-wrap:anywhere]">
                        <div className="flex items-center justify-between gap-2">
                            <bdi className="truncate font-semibold">{review.customer_name?.trim() || t("guest")}</bdi>
                            <span className="shrink-0 text-sm text-primary">{t("score", { stars: review.stars })}</span>
                        </div>
                        {review.description && (
                            <p dir="auto" className="mt-1 line-clamp-2 text-sm leading-6 text-muted-foreground">
                                {review.description}
                            </p>
                        )}
                    </li>
                ))}
            </ul>
        </>
    );
}

export default function OverviewPanels() {
    const t = useTranslations("Overview");
    const panel = "min-w-0 rounded-3xl border bg-card p-4 text-card-foreground sm:p-7";
    return (
        <div className="mt-5 grid gap-5 lg:grid-cols-2 motion-safe:animate-in motion-safe:fade-in motion-safe:[animation-duration:400ms]">
            <section className={panel}>
                <Heading title={t("items")} href="/dashboard/items" />
                <MenuPreview />
            </section>
            <section className={panel}>
                <Heading title={t("reviews")} href="/dashboard/customer-review" />
                <ReviewPreview />
            </section>
        </div>
    );
}
