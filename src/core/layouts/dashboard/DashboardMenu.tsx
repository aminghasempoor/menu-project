"use client";

import { useState, type ReactNode } from "react";
import OverviewPanels from "@/components/Dashboard/Main/OverviewPanels";
import FeaturedDish from "@/components/Dashboard/Main/FeaturedDish";
import { Coffee, Utensils } from "lucide-react";
import { useTranslations } from "next-intl";
import { usePathname } from "@/i18n/routing";
import useUserStore from "@/lib/utils/userStore";

import { MenuContext, type MenuType } from "@/lib/hooks/useMenuType";

export function DashboardMenu({ children }: { children: ReactNode }) {
    const t = useTranslations("DashboardMenu");
    const pathname = usePathname();
    const username = useUserStore((state) => state.user.username);
    const key = "dashboard-menu:" + username;
    const [menu, setMenu] = useState<MenuType>(() => {
        try {
            return localStorage.getItem(key) === "2" ? "2" : "1";
        } catch {
            return "1";
        }
    });
    const options = [
        { id: "1", label: t("cafe"), Icon: Coffee },
        { id: "2", label: t("restaurant"), Icon: Utensils },
    ] as const;
    const scoped = pathname === "/dashboard/items" || pathname === "/dashboard/categories";

    function choose(id: MenuType) {
        setMenu(id);
        try {
            localStorage.setItem(key, id);
        } catch {
            // The selection still works in memory when storage is disabled.
        }
    }

    return (
        <MenuContext.Provider value={menu}>
            {scoped && <div className="mb-5">{picker()}</div>}
            <div key={scoped ? menu : "account"}>{children}</div>
            {pathname === "/dashboard" && (
                <section className="mt-6">
                    {picker()}
                    <FeaturedDish key={menu} />
                    <OverviewPanels />
                </section>
            )}
        </MenuContext.Provider>
    );

    function picker() {
        return (
            <div role="group" aria-label={t("menu")} className="inline-flex max-w-full rounded-full border bg-card p-1">
                {options.map(({ id, label, Icon }) => (
                    <button
                        key={id}
                        type="button"
                        aria-pressed={menu === id}
                        onClick={() => choose(id)}
                        className="flex min-h-11 items-center gap-2 rounded-full px-3 text-sm hover:bg-accent focus-visible:outline aria-[pressed=true]:bg-primary aria-[pressed=true]:text-primary-foreground motion-safe:transition-colors sm:px-5"
                    >
                        <Icon aria-hidden className="size-4" />
                        {label}
                    </button>
                ))}
            </div>
        );
    }
}
