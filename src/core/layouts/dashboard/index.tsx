"use client";

import React from "react";
import { Menu, PanelLeft } from "lucide-react";
import { useTranslations } from "next-intl";
import { SidebarProvider, useSidebar } from "@/components/ui/sidebar";
import LanguageSwitcher from "@/core/LanguageToggleButton";
import { ModeToggle } from "@/core/ThemeToggleButton";
import { PalettePicker } from "./PalettePicker";
import { usePathname } from "@/i18n/routing";
import { getDashboardSidebarItems } from "@/core/utils/dashboardSidebarItems";
import { DashboardMenu } from "./DashboardMenu";
import { DashboardSidebar } from "./DashboardSidebar";

function Workspace({ children }: { children: React.ReactNode }) {
    const t = useTranslations("Sidebar");
    const pathname = usePathname();
    const title = getDashboardSidebarItems(t).find((item) => item.url === pathname)?.title ?? t("title");
    const { isMobile, open, openMobile, toggleSidebar } = useSidebar();
    const trigger = React.useRef<HTMLButtonElement>(null);
    const Icon = isMobile ? Menu : PanelLeft;

    return (
        <>
            <DashboardSidebar trigger={trigger} />
            <div className="min-w-0 flex-1">
                <header className="sticky top-0 z-20 flex min-h-16 items-center gap-1 border-b bg-background/95 px-2 backdrop-blur-md sm:gap-3 sm:px-6">
                    <button
                        ref={trigger}
                        type="button"
                        onClick={toggleSidebar}
                        aria-label={t("toggle")}
                        aria-expanded={isMobile ? openMobile : open}
                        className="grid size-11 shrink-0 place-items-center rounded-full hover:bg-accent focus-visible:outline active:bg-secondary motion-safe:transition-[background-color,transform] motion-safe:active:scale-90"
                    >
                        <Icon aria-hidden className="size-5 rtl:-scale-x-100" />
                    </button>
                    <h1 className="min-w-0 flex-1 truncate font-serif text-lg rtl:font-doran sm:text-2xl">{title}</h1>
                    <LanguageSwitcher />
                    <PalettePicker />
                    <ModeToggle />
                </header>
                <div className="mx-auto max-w-screen-2xl px-4 py-6 sm:px-6 lg:p-10">
                    <DashboardMenu>{children}</DashboardMenu>
                </div>
            </div>
        </>
    );
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
    return (
        <SidebarProvider className="min-h-svh items-start bg-background font-sans text-foreground rtl:font-pinar">
            <Workspace>{children}</Workspace>
        </SidebarProvider>
    );
}
