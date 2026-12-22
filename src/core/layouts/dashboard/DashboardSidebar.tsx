"use client";

import { useEffect, useRef, type RefObject } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { useLocale, useTranslations } from "next-intl";
import { ConciergeBell, X } from "lucide-react";
import { Link, usePathname } from "@/i18n/routing";
import { useSidebar } from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";
import { getDashboardSidebarItems } from "@/core/utils/dashboardSidebarItems";
import useUserStore from "@/lib/utils/userStore";
import SidebarFooterComponent, { useSidebarLogout } from "./SidebarFooter";
import { SidebarHint } from "./SidebarHint";

function Navigation({ compact = false, logout }: { compact?: boolean; logout: ReturnType<typeof useSidebarLogout> }) {
    const t = useTranslations("Sidebar");
    const pathname = usePathname();
    const role = useUserStore((state) => state.user.role);
    const { isMobile, setOpenMobile } = useSidebar();
    const items = getDashboardSidebarItems(t).filter((item) => !item.adminOnly || role === "admin");
    const activeIndex = items.findIndex((item) => item.url === pathname);

    return (
        <div
            className={cn(
                "flex h-full flex-col overflow-x-hidden overflow-y-auto overscroll-contain bg-card pb-4 text-card-foreground [scrollbar-width:thin]",
                compact ? "px-2" : "px-3",
                isMobile ? "scroll-pt-20" : "pt-4"
            )}
        >
            <div
                className={cn(
                    "mb-4 flex shrink-0 items-center border-b border-border pb-4",
                    isMobile ? "sticky top-0 z-10 justify-between bg-card pt-4" : compact ? "justify-center" : "px-3"
                )}
            >
                <SidebarHint compact={compact} label="Menulita">
                    <Link
                        href="/"
                        dir="ltr"
                        aria-label="Menulita"
                        className="flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-xl font-serif text-3xl tracking-tight focus-visible:outline motion-safe:transition-transform motion-safe:active:scale-95"
                    >
                        <ConciergeBell aria-hidden className="size-7 shrink-0 text-primary" />
                        {!compact && "Menulita"}
                    </Link>
                </SidebarHint>
                {isMobile && (
                    <Dialog.Close
                        aria-label={t("close")}
                        className="grid size-11 shrink-0 place-items-center rounded-full bg-secondary/60 hover:bg-secondary focus-visible:outline focus-visible:outline-primary motion-safe:transition-transform motion-safe:active:scale-90"
                    >
                        <X aria-hidden className="size-5" />
                    </Dialog.Close>
                )}
            </div>
            <nav aria-label={t("title")} className="relative grid shrink-0 auto-rows-[3rem] grid-cols-1 gap-1">
                {activeIndex >= 0 && (
                    <span
                        aria-hidden
                        style={{ transform: `translateY(calc(${activeIndex} * (100% + 0.25rem)))` }}
                        className="pointer-events-none absolute inset-x-0 top-0 h-12 rounded-xl bg-accent/50 motion-safe:transition-transform motion-safe:duration-300 motion-safe:[transition-timing-function:cubic-bezier(.22,1,.36,1)] dark:bg-accent"
                    >
                        <span className="absolute inset-y-2 start-0 w-1 rounded-full bg-primary" />
                    </span>
                )}
                {items.map(({ url, title, icon: Icon }) => (
                    <SidebarHint key={url} label={title} compact={compact}>
                        <Link
                            href={url}
                            aria-label={title}
                            aria-current={pathname === url ? "page" : undefined}
                            onClick={() => setOpenMobile(false)}
                            className={cn(
                                "group relative flex min-w-0 items-center gap-3 overflow-hidden rounded-xl focus-visible:outline aria-[current=page]:font-semibold motion-safe:transition-[color,background-color,transform,padding] motion-safe:duration-200 motion-safe:active:scale-95",
                                compact ? "ps-[calc(50%-0.625rem)]" : "px-3",
                                "whitespace-nowrap text-[0.9375rem] focus-visible:outline-primary aria-[current=page]:text-primary",
                                pathname !== url && "hover:bg-secondary/60 active:bg-secondary"
                            )}
                        >
                            <Icon
                                aria-hidden
                                className="size-5 shrink-0 motion-safe:transition-transform motion-safe:group-hover:scale-110"
                            />
                            <span
                                className={cn(
                                    "motion-safe:transition-opacity",
                                    compact ? "opacity-0" : "opacity-100 motion-safe:delay-75"
                                )}
                            >
                                {title}
                            </span>
                        </Link>
                    </SidebarHint>
                ))}
            </nav>
            <SidebarFooterComponent compact={compact} logout={logout} />
        </div>
    );
}

export function DashboardSidebar({ trigger }: { trigger: RefObject<HTMLButtonElement | null> }) {
    const t = useTranslations("Sidebar");
    const rtl = useLocale() === "fa";
    const { isMobile, open, openMobile, setOpenMobile } = useSidebar();
    const logout = useSidebarLogout();
    const swipe = useRef<{ x: number; y: number } | null>(null);

    useEffect(() => {
        if (!isMobile) setOpenMobile(false);
    }, [isMobile, setOpenMobile]);

    if (!isMobile) {
        return (
            <aside
                className={cn(
                    "sticky top-3 mx-3 my-3 hidden h-[calc(100dvh-1.5rem)] shrink-0 overflow-hidden rounded-3xl border border-border/70 bg-card shadow-[0_8px_24px_-10px_rgba(48,24,12,0.24)] motion-safe:transition-[width] motion-safe:duration-300 motion-safe:[transition-timing-function:cubic-bezier(.22,1,.36,1)] md:block dark:shadow-black/40",
                    open ? "w-60 lg:w-64" : "w-[4.5rem]"
                )}
            >
                <Navigation compact={!open} logout={logout} />
            </aside>
        );
    }

    return (
        <Dialog.Root open={openMobile} onOpenChange={setOpenMobile}>
            <Dialog.Portal>
                <Dialog.Overlay className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm motion-safe:duration-200 motion-safe:data-[state=open]:animate-in motion-safe:data-[state=open]:fade-in motion-safe:data-[state=closed]:animate-out motion-safe:data-[state=closed]:fade-out" />
                <Dialog.Content
                    aria-describedby={undefined}
                    onFocusCapture={(event) => {
                        // Radix wraps keyboard focus with preventScroll, even on short screens.
                        if (event.target.matches(":focus-visible")) {
                            event.target.scrollIntoView({ block: "nearest", inline: "nearest" });
                        }
                    }}
                    onTouchStart={({ touches }) => {
                        const touch = touches[0];
                        swipe.current = touches.length === 1 ? { x: touch.clientX, y: touch.clientY } : null;
                    }}
                    onTouchCancel={() => {
                        swipe.current = null;
                    }}
                    onTouchEnd={(event) => {
                        const start = swipe.current;
                        swipe.current = null;
                        if (!start || event.touches.length) return;
                        const touch = event.changedTouches[0];
                        const outward = (touch.clientX - start.x) * (rtl ? 1 : -1);
                        if (outward < 64 || outward < Math.abs(touch.clientY - start.y) * 1.5) return;
                        event.preventDefault();
                        setOpenMobile(false);
                    }}
                    onCloseAutoFocus={(event) => {
                        event.preventDefault();
                        trigger.current?.focus({ preventScroll: true });
                    }}
                    style={{
                        top: "calc(env(safe-area-inset-top, 0px) + 12px)",
                        bottom: "calc(env(safe-area-inset-bottom, 0px) + 12px)",
                        [rtl ? "right" : "left"]: rtl
                            ? "calc(env(safe-area-inset-right, 0px) + 12px)"
                            : "calc(env(safe-area-inset-left, 0px) + 12px)",
                        maxWidth:
                            "calc(100% - env(safe-area-inset-left, 0px) - env(safe-area-inset-right, 0px) - 44px)",
                    }}
                    className={cn(
                        "fixed z-50 w-72 overflow-hidden rounded-3xl border border-border/70 bg-card font-sans shadow-2xl outline-none [touch-action:pan-y_pinch-zoom] rtl:font-pinar",
                        "motion-safe:data-[state=open]:animate-in motion-safe:data-[state=open]:fade-in motion-safe:data-[state=open]:[animation-duration:240ms]",
                        "motion-safe:data-[state=closed]:animate-out motion-safe:data-[state=closed]:fade-out motion-safe:data-[state=closed]:[animation-duration:180ms]",
                        rtl
                            ? "motion-safe:data-[state=open]:slide-in-from-right motion-safe:data-[state=closed]:slide-out-to-right"
                            : "motion-safe:data-[state=open]:slide-in-from-left motion-safe:data-[state=closed]:slide-out-to-left"
                    )}
                >
                    <Dialog.Title className="sr-only">{t("title")}</Dialog.Title>
                    <Navigation logout={logout} />
                </Dialog.Content>
            </Dialog.Portal>
        </Dialog.Root>
    );
}
