"use client";

import { useTranslations } from "next-intl";
import type { User } from "@/lib/hooks/useUserManagement";
import RowActions from "./RowActions";

export function UserColumns({ user, onSaved }: { user: User; onSaved: () => void }) {
    const t = useTranslations("UserManagement");
    const settings = useTranslations("Settings");
    const role = user.role === "admin" || user.role === "manager" ? t(user.role) : settings("notProvided");

    return (
        <li className="grid items-center gap-4 p-4 [overflow-wrap:anywhere] sm:p-5 lg:grid-cols-[1fr_1fr_auto]">
            <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                    <bdi className="font-semibold">{user.username}</bdi>
                    <span className="rounded-full bg-accent px-2.5 py-1 text-xs font-medium text-accent-foreground">
                        {role}
                    </span>
                </div>
                {user.name_fa?.trim() && <bdi className="block text-sm text-muted-foreground">{user.name_fa}</bdi>}
            </div>
            <dl className="min-w-0 space-y-1 text-sm">
                {(["email", "phone_number"] as const).map((field) => (
                    <div key={field}>
                        <dt className="sr-only">{settings(field)}</dt>
                        <dd>
                            {user[field]?.trim() ? (
                                <bdi dir="ltr">{user[field]}</bdi>
                            ) : (
                                <span className="text-muted-foreground">
                                    {settings(field)} · {settings("notProvided")}
                                </span>
                            )}
                        </dd>
                    </div>
                ))}
            </dl>
            <RowActions user={user} onSaved={onSaved} />
        </li>
    );
}
