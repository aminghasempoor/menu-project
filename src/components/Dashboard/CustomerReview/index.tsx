"use client";

import { useRef, useState } from "react";
import { Input } from "@/components/ui/input";
import { useLocale, useTranslations } from "next-intl";
import { MessageSquare, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useDashboardReviews } from "@/lib/hooks/useDashboardReviews";
import ReviewSkeleton from "./ReviewSkeleton";

function validScore(stars: number) {
    return Number.isInteger(stars) && stars >= 1 && stars <= 5;
}

export default function CustomerReviewComponent() {
    const t = useTranslations("Overview");
    const reviews = useTranslations("DashboardReviews");
    const locale = useLocale();
    const { data = [], isLoading, error, mutate, isValidating } = useDashboardReviews();
    const searchRef = useRef<HTMLInputElement>(null);
    const [query, setQuery] = useState("");
    const [rating, setRating] = useState("");
    const term = query.trim().toLocaleLowerCase(locale);
    const matches = data.filter((review) => {
        if (rating && review.stars !== Number(rating)) return false;
        const name = review.customer_name?.trim() || t("guest");
        return (
            !term ||
            name.toLocaleLowerCase(locale).includes(term) ||
            review.description?.toLocaleLowerCase(locale).includes(term)
        );
    });
    const scored = data.filter(({ stars }) => validScore(stars));
    const average = scored.length ? scored.reduce((sum, review) => sum + review.stars, 0) / scored.length : null;

    return (
        <section aria-labelledby="reviews-title" className="space-y-5">
            <h2 id="reviews-title" className="text-2xl font-bold tracking-tight sm:text-3xl">
                {t("reviews")}
            </h2>
            {isLoading ? (
                <ReviewSkeleton />
            ) : error ? (
                <div className="rounded-3xl border bg-card p-6 text-center">
                    <p role="alert">{reviews("loadError")}</p>
                    <Button
                        type="button"
                        disabled={isValidating}
                        onClick={() => void mutate()}
                        className="mt-4 min-h-11 rounded-full motion-reduce:transition-none"
                    >
                        {isValidating ? t("loading") : t("retry")}
                    </Button>
                </div>
            ) : !data.length ? (
                <div role="status" className="rounded-3xl border bg-card px-4 py-10 text-center">
                    <MessageSquare aria-hidden className="mx-auto mb-3 size-7 text-primary" />
                    {t("noReviews")}
                </div>
            ) : (
                <>
                    <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border bg-card p-5">
                        <div className="space-y-1">
                            <p className="text-sm text-muted-foreground">{reviews("average")}</p>
                            {average === null ? (
                                <p>{reviews("unavailable")}</p>
                            ) : (
                                <p className="flex items-center gap-2 text-3xl font-semibold tabular-nums">
                                    <Star aria-hidden className="size-6 fill-current text-primary" />
                                    {average.toLocaleString(locale, { maximumFractionDigits: 1 })}
                                    <span className="text-sm text-muted-foreground">
                                        / {(5).toLocaleString(locale)}
                                    </span>
                                </p>
                            )}
                        </div>
                        <p className="font-medium">{t("count", { count: data.length })}</p>
                    </div>
                    <div className="flex flex-col gap-3 sm:flex-row">
                        <Input
                            ref={searchRef}
                            type="search"
                            aria-label={reviews("search")}
                            placeholder={reviews("search")}
                            value={query}
                            onChange={(event) => setQuery(event.target.value)}
                            className="h-12 min-w-0 rounded-full bg-card px-4 motion-reduce:transition-none"
                        />
                        <select
                            aria-label={reviews("rating")}
                            value={rating}
                            onChange={(event) => setRating(event.target.value)}
                            className="h-12 shrink-0 rounded-full border border-input bg-card px-4 focus-visible:ring-2 focus-visible:ring-ring"
                        >
                            <option value="">{reviews("allRatings")}</option>
                            {[5, 4, 3, 2, 1].map((stars) => (
                                <option key={stars} value={stars}>
                                    {t("score", { stars })}
                                </option>
                            ))}
                        </select>
                        <Button
                            type="button"
                            variant="outline"
                            disabled={!query && !rating}
                            className="h-12 shrink-0 rounded-full motion-reduce:transition-none"
                            onClick={() => {
                                setQuery("");
                                setRating("");
                                searchRef.current?.focus();
                            }}
                        >
                            {reviews("reset")}
                        </Button>
                    </div>
                    <p role="status" className="text-sm text-muted-foreground">
                        {matches.length
                            ? reviews("results", { count: matches.length, total: data.length })
                            : reviews("noMatches")}
                    </p>
                    <ul className="grid gap-4 lg:grid-cols-2 motion-safe:animate-in motion-safe:fade-in motion-safe:[animation-duration:300ms]">
                        {matches.map((review) => (
                            <li
                                key={review.id}
                                className="min-w-0 space-y-4 rounded-3xl border bg-card p-5 text-card-foreground [overflow-wrap:anywhere]"
                            >
                                <div className="flex flex-wrap items-center justify-between gap-3">
                                    <bdi className="min-w-0 font-semibold">
                                        {review.customer_name?.trim() || t("guest")}
                                    </bdi>
                                    {validScore(review.stars) ? (
                                        <span
                                            role="img"
                                            aria-label={t("score", { stars: review.stars })}
                                            className="flex gap-1"
                                        >
                                            {[1, 2, 3, 4, 5].map((n) => (
                                                <Star
                                                    key={n}
                                                    aria-hidden
                                                    className={
                                                        n <= review.stars
                                                            ? "size-4 fill-current text-primary"
                                                            : "size-4 text-muted-foreground"
                                                    }
                                                />
                                            ))}
                                        </span>
                                    ) : (
                                        <span className="text-sm text-muted-foreground">{reviews("unavailable")}</span>
                                    )}
                                </div>
                                {review.description?.trim() && (
                                    <p dir="auto" className="whitespace-pre-wrap leading-7">
                                        {review.description}
                                    </p>
                                )}
                            </li>
                        ))}
                    </ul>
                </>
            )}
        </section>
    );
}
