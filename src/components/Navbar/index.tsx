"use client";
import Image from "next/image";
import LanguageSwitcher from "@/core/LanguageToggleButton";
import { ModeToggle } from "@/core/ThemeToggleButton";
import { Link, usePathname } from "@/i18n/routing";
import { useTheme } from "next-themes";
import { useVenue } from "@/components/VenueProvider";
import { useTranslations } from "next-intl";

export function Navbar() {
    const { resolvedTheme } = useTheme();
    const venue = useVenue();
    const pathname = usePathname();
    const t = useTranslations();
    const isCafe = pathname === "/caffe-menu";
    const isRestaurant = pathname === "/restaurant-menu";
    const logo = resolvedTheme === "dark" ? venue?.icon_dark || venue?.icon : venue?.icon || venue?.icon_dark;
    const name = venue?.name_fa || t("Global.appName");

    return (
        <header className="page-gutter flex flex-wrap items-center justify-between gap-x-1 gap-y-2 min-[360px]:gap-3 border-b border-current/10 bg-background py-4 text-foreground">
            <Link
                href="/"
                className="venue-title inline-flex min-h-11 min-w-11 max-w-full items-center rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
            >
                {logo ? (
                    <Image
                        src={logo}
                        alt={name}
                        width={100}
                        height={48}
                        unoptimized
                        loading="eager"
                        className="h-12 w-auto max-w-32 object-contain"
                    />
                ) : (
                    <bdi>{name}</bdi>
                )}
            </Link>
            <div className="flex flex-wrap items-center gap-1 min-[360px]:gap-3">
                {venue?.has_restaurant && (isCafe || isRestaurant) && (
                    <Link
                        href={isCafe ? "/restaurant-menu" : "/caffe-menu"}
                        prefetch={false}
                        className="inline-flex min-h-11 items-center rounded-full border border-current/30 px-2 min-[360px]:px-4 py-2 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary motion-safe:transition-colors hover:bg-black/5 dark:hover:bg-white/10"
                    >
                        {t(isCafe ? "FirstPage.restaurant" : "FirstPage.caffe")}
                    </Link>
                )}
                <ModeToggle />
                <LanguageSwitcher />
            </div>
        </header>
    );
}
