"use client";

import { useTranslations } from "next-intl";
import { Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useUserManagement } from "@/lib/hooks/useUserManagement";
import { DataTable } from "./DataTable";
import TableToolbar from "./TableToolbar";
import UserSkeleton from "./UserSkeleton";

export default function UserManagementComponent() {
    const t = useTranslations("UserManagement");
    const common = useTranslations("Overview");
    const { data, isLoading, error, mutate, isValidating } = useUserManagement();

    return (
        <section aria-labelledby="users-title" className="min-w-0 space-y-5">
            <header className="flex flex-wrap items-center justify-between gap-3">
                <h2 id="users-title" tabIndex={-1} className="text-2xl font-bold tracking-tight sm:text-3xl">
                    {t("user_management")}
                </h2>
                {data && !error && <TableToolbar onCreated={() => void mutate()} />}
            </header>
            {error ? (
                <div className="rounded-3xl border bg-card p-6 text-center">
                    <p role="alert">{t("loadError")}</p>
                    <Button
                        disabled={isValidating}
                        onClick={() => void mutate()}
                        className="mt-4 min-h-11 rounded-full motion-reduce:transition-none"
                    >
                        {isValidating ? common("loading") : common("retry")}
                    </Button>
                </div>
            ) : isLoading || !data ? (
                <UserSkeleton />
            ) : data.length === 0 ? (
                <div role="status" className="rounded-3xl border bg-card px-4 py-10 text-center">
                    <Users aria-hidden className="mx-auto mb-3 size-7 text-primary" />
                    {t("empty")}
                </div>
            ) : (
                <div className="min-w-0 motion-safe:animate-in motion-safe:fade-in motion-safe:[animation-duration:300ms]">
                    <DataTable data={data} onSaved={() => void mutate()} />
                </div>
            )}
        </section>
    );
}
