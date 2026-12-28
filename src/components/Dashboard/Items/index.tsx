"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import useFoods from "@/lib/hooks/useFoods";
import { AddItem } from "./Create/AddItem";
import { ItemContent } from "./ItemContent";
import { AvailabilitySwitch } from "./AvailabilitySwitch";
import { useEditItemStore } from "@/lib/utils/useEditItemStore";
import { CatalogSkeleton } from "../DashboardSkeletons";
import { EditController } from "./EditController";

export function ItemsComponent() {
    const t = useTranslations("Items");
    const locale = useLocale();
    const searchRef = useRef<HTMLInputElement>(null);
    const [query, setQuery] = useState("");
    const { foods, loadingFoods, errorFoods, mutateFoods } = useFoods();
    const saved = useEditItemStore((state) => state.saved);
    useEffect(() => {
        if (!saved) return;
        const timer = window.setTimeout(() => useEditItemStore.setState({ saved: false }), 4000);
        return () => window.clearTimeout(timer);
    }, [saved]);

    const term = query.trim().toLocaleLowerCase(locale);
    const matches = term
        ? foods.filter((food) =>
              [food.name, food.name_fa, food.category_name_fa, food.username].some((value) =>
                  value?.toLocaleLowerCase(locale).includes(term)
              )
          )
        : foods;

    return (
        <section aria-label={t("title")} className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="relative min-w-0 flex-auto sm:max-w-md">
                    <Search aria-hidden className="absolute start-4 top-3.5 size-5 text-muted-foreground" />
                    <Input
                        id="item-search"
                        ref={searchRef}
                        type="text"
                        role="searchbox"
                        aria-label={t("search")}
                        placeholder={t("search")}
                        className="h-12 rounded-full bg-card px-12 md:text-base motion-reduce:transition-none"
                        value={query}
                        onChange={(event) => setQuery(event.target.value)}
                    />
                    {query && (
                        <button
                            type="button"
                            aria-label={t("clear")}
                            onClick={() => {
                                setQuery("");
                                searchRef.current?.focus();
                            }}
                            className="absolute end-0.5 top-0.5 grid size-11 place-items-center rounded-full hover:bg-accent focus-visible:outline"
                        >
                            <X aria-hidden className="size-4" />
                        </button>
                    )}
                </div>
                <AddItem />
            </div>
            {saved && (
                <p role="status" className="rounded-2xl bg-accent px-4 py-3 text-sm text-accent-foreground">
                    {t("saved")}
                </p>
            )}
            {loadingFoods ? (
                <CatalogSkeleton />
            ) : errorFoods ? (
                <div className="rounded-3xl border bg-card p-6 text-center">
                    <p role="alert">{t("loadError")}</p>
                    <Button
                        className="mt-4 min-h-11 rounded-full motion-reduce:transition-none"
                        onClick={() => void mutateFoods()}
                    >
                        {t("retry")}
                    </Button>
                </div>
            ) : !matches.length ? (
                <p role="status" className="rounded-3xl border bg-card px-4 py-10 text-center text-muted-foreground">
                    {t(foods.length ? "noMatches" : "empty")}
                </p>
            ) : (
                <>
                    <p role="status" className="text-sm text-muted-foreground">
                        {t("count", { count: matches.length })}
                    </p>
                    <ul className="divide-y rounded-3xl border bg-card text-card-foreground motion-safe:animate-in motion-safe:fade-in motion-safe:[animation-duration:300ms]">
                        {matches.map((food) => (
                            <li key={food.id} className="flex items-center gap-1 p-1 sm:gap-3">
                                <div className="min-w-0 flex-1">
                                    <ItemContent food={food} />
                                </div>
                                <AvailabilitySwitch food={food} mutateFoods={mutateFoods} />
                            </li>
                        ))}
                    </ul>
                </>
            )}
            <EditController />
        </section>
    );
}
