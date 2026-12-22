"use client";

import { useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { User } from "@/lib/hooks/useUserManagement";
import { UserColumns } from "./columns";

const pageSize = 10;

export function DataTable({ data, onSaved }: { data: User[]; onSaved: () => void }) {
    const t = useTranslations("UserManagement");
    const locale = useLocale();
    const search = useRef<HTMLInputElement>(null);
    const list = useRef<HTMLUListElement>(null);
    const [query, setQuery] = useState("");
    const [page, setPage] = useState(1);
    const term = query.trim().toLocaleLowerCase(locale);
    const matches = term
        ? data.filter((user) =>
              [user.username, user.name_fa, user.email, user.phone_number].some((value) =>
                  value?.toLocaleLowerCase(locale).includes(term)
              )
          )
        : data;
    const pages = Math.ceil(matches.length / pageSize);
    const current = Math.min(page, Math.max(1, pages));
    const visible = matches.slice((current - 1) * pageSize, current * pageSize);

    function changePage(next: number) {
        setPage(next);
        list.current?.focus({ preventScroll: true });
        list.current?.scrollIntoView({ block: "start", behavior: "instant" });
    }

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3">
                <Input
                    ref={search}
                    type="search"
                    aria-label={t("search")}
                    placeholder={t("search")}
                    value={query}
                    onChange={(event) => {
                        setQuery(event.target.value);
                        setPage(1);
                    }}
                    className="h-12 min-w-0 flex-auto rounded-xl bg-card sm:w-auto motion-reduce:transition-none"
                />
                <Button
                    variant="outline"
                    disabled={!query}
                    className="min-h-11 rounded-full motion-reduce:transition-none"
                    onClick={() => {
                        setQuery("");
                        setPage(1);
                        search.current?.focus();
                    }}
                >
                    {t("clear")}
                </Button>
                <p role="status" className="text-sm text-muted-foreground">
                    {t("results", { count: matches.length, total: data.length })}
                </p>
            </div>
            {visible.length ? (
                <ul
                    ref={list}
                    tabIndex={-1}
                    aria-label={t("user_management")}
                    className="scroll-mt-20 divide-y rounded-3xl border bg-card text-card-foreground focus-visible:outline"
                >
                    {visible.map((user) => (
                        <UserColumns key={user.id} user={user} onSaved={onSaved} />
                    ))}
                </ul>
            ) : (
                <p className="rounded-3xl border bg-card px-4 py-10 text-center">{t("noResults")}</p>
            )}
            {pages > 1 && (
                <nav aria-label={t("pagination")} className="flex flex-wrap items-center justify-between gap-2">
                    <Button
                        variant="outline"
                        disabled={current === 1}
                        onClick={() => changePage(current - 1)}
                        className="min-h-11 rounded-full motion-reduce:transition-none"
                    >
                        {t("previous")}
                    </Button>
                    <span aria-live="polite" className="text-sm tabular-nums">
                        {t("page", { current, pages })}
                    </span>
                    <Button
                        variant="outline"
                        disabled={current === pages}
                        onClick={() => changePage(current + 1)}
                        className="min-h-11 rounded-full motion-reduce:transition-none"
                    >
                        {t("next")}
                    </Button>
                </nav>
            )}
        </div>
    );
}
