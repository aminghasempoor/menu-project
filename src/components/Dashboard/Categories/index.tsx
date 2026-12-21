"use client";

import { useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import useCategories from "@/lib/hooks/useCategories";
import { AddCategory } from "./Create/AddCategory";
import { CategoryContent } from "./CategoryContent";
import useUserStore from "@/lib/utils/userStore";
import { EditController } from "./EditController";

export function CategoryComponent() {
    const t = useTranslations("Categories");
    const locale = useLocale();
    const searchRef = useRef<HTMLInputElement>(null);
    const [query, setQuery] = useState("");
    const { categories, loadingCategories, errorCategories, mutateCategories } = useCategories();
    const admin = useUserStore((state) => state.user.role === "admin");
    const term = query.trim().toLocaleLowerCase(locale);
    const matches = term
        ? categories.filter((category) =>
              [category.name, category.name_fa, admin ? category.username : undefined].some((value) =>
                  value?.toLocaleLowerCase(locale).includes(term)
              )
          )
        : categories;

    return (
        <section aria-label={t("title")} className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="relative min-w-0 flex-auto sm:max-w-md">
                    <Search aria-hidden className="absolute start-4 top-3.5 size-5 text-muted-foreground" />
                    <Input
                        id="category-search"
                        ref={searchRef}
                        type="text"
                        role="searchbox"
                        aria-label={t(admin ? "adminSearch" : "search")}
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
                <AddCategory />
            </div>
            {loadingCategories ? (
                <div role="status" className="space-y-3">
                    <span className="sr-only">{t("loading")}</span>
                    {[0, 1, 2].map((id) => (
                        <div key={id} className="h-24 rounded-3xl border bg-card motion-safe:animate-pulse" />
                    ))}
                </div>
            ) : errorCategories ? (
                <div className="rounded-3xl border bg-card p-6 text-center">
                    <p role="alert">{t("loadError")}</p>
                    <Button
                        className="mt-4 min-h-11 rounded-full motion-reduce:transition-none"
                        onClick={() => void mutateCategories()}
                    >
                        {t("retry")}
                    </Button>
                </div>
            ) : !matches.length ? (
                <p role="status" className="rounded-3xl border bg-card px-4 py-10 text-center text-muted-foreground">
                    {t(categories.length ? "noMatches" : "empty")}
                </p>
            ) : (
                <>
                    <p role="status" className="text-sm text-muted-foreground">
                        {t("count", { count: matches.length })}
                    </p>
                    <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3 motion-safe:animate-in motion-safe:fade-in motion-safe:[animation-duration:300ms]">
                        {matches.map((category) => (
                            <li key={category.id} className="min-w-0">
                                <CategoryContent category={category} admin={admin} />
                            </li>
                        ))}
                    </ul>
                </>
            )}
            <EditController />
        </section>
    );
}
