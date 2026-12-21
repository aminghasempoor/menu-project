"use client";

import { useEffect, type RefObject } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { useLocale, useTranslations } from "next-intl";
import { ConciergeBell, X } from "lucide-react";
import { Link, usePathname } from "@/i18n/routing";
import { useSidebar } from "@/components/ui/sidebar";
import { getDashboardSidebarItems } from "@/core/utils/dashboardSidebarItems";
import useUserStore from "@/lib/utils/userStore";
import SidebarFooterComponent from "./SidebarFooter";

function Navigation({ compact = false }: { compact?: boolean }) {
    const t = useTranslations("Sidebar");
    const pathname = usePathname();
    const role = useUserStore((state) => state.user.role);
    const { isMobile, setOpenMobile } = useSidebar();
    const items = getDashboardSidebarItems(t).filter((item) => !item.adminOnly || role === "admin");

    return (
        <div className="flex h-full flex-col overflow-y-auto bg-primary px-3 py-4 text-primary-foreground dark:bg-card dark:text-card-foreground">
            <div className="mb-6 flex items-center justify-between">
                <Link
                    href="/"
                    dir="ltr"
                    aria-label="Menulita"
                    className="flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-xl font-serif text-3xl tracking-tight focus-visible:outline"
                >
                    <ConciergeBell aria-hidden className="size-7" />
                    {!compact && "Menulita"}
                </Link>
                {isMobile && (
                    <Dialog.Close
                        aria-label={t("close")}
                        className="grid size-11 place-items-center rounded-full hover:bg-white/10 focus-visible:outline"
                    >
                        <X aria-hidden className="size-5" />
                    </Dialog.Close>
                )}
            </div>
            <nav aria-label={t("title")} className="grid gap-1">
                {items.map(({ url, title, icon: Icon }) => (
                    <Link
                        key={url}
                        href={url}
                        aria-label={title}
                        title={compact ? title : undefined}
                        aria-current={pathname === url ? "page" : undefined}
                        onClick={() => setOpenMobile(false)}
                        className="flex min-h-12 items-center gap-3 rounded-xl px-3 text-sm hover:bg-white/10 focus-visible:outline aria-[current=page]:bg-background aria-[current=page]:font-semibold aria-[current=page]:text-foreground motion-safe:transition-colors dark:aria-[current=page]:bg-primary dark:aria-[current=page]:text-primary-foreground"
                    >
                        <Icon aria-hidden className="size-5 shrink-0" />
                        {!compact && title}
                    </Link>
                ))}
            </nav>
            <SidebarFooterComponent compact={compact} />
        </div>
    );
}

export function DashboardSidebar({ trigger }: { trigger: RefObject<HTMLButtonElement | null> }) {
    const t = useTranslations("Sidebar");
    const rtl = useLocale() === "fa";
    const { isMobile, open, openMobile, setOpenMobile } = useSidebar();

    useEffect(() => {
        if (!isMobile) setOpenMobile(false);
    }, [isMobile, setOpenMobile]);

    if (!isMobile) {
        return (
            <aside
                className={`sticky top-0 hidden h-dvh shrink-0 overflow-hidden motion-safe:transition-[width] md:block ${open ? "w-60" : "w-[4.25rem]"}`}
            >
                <Navigation compact={!open} />
            </aside>
        );
    }

    return (
        <Dialog.Root open={openMobile} onOpenChange={setOpenMobile}>
            <Dialog.Portal>
                <Dialog.Overlay className="fixed inset-0 z-40 bg-black/50 motion-safe:animate-in motion-safe:fade-in" />
                <Dialog.Content
                    aria-describedby={undefined}
                    onCloseAutoFocus={(event) => {
                        event.preventDefault();
                        trigger.current?.focus();
                    }}
                    className={`fixed inset-y-0 start-0 z-50 w-72 max-w-[90vw] font-sans shadow-xl outline-none rtl:font-pinar motion-safe:animate-in motion-safe:[animation-duration:240ms] ${rtl ? "motion-safe:slide-in-from-right" : "motion-safe:slide-in-from-left"}`}
                >
                    <Dialog.Title className="sr-only">{t("title")}</Dialog.Title>
                    <Navigation />
                </Dialog.Content>
            </Dialog.Portal>
        </Dialog.Root>
    );
}
