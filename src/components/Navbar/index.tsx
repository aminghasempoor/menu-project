"use client";
import { useState } from "react";
import Image from "next/image";
import LanguageSwitcher from "@/core/LanguageToggleButton";
import { ModeToggle } from "@/core/ThemeToggleButton";
import { Link, usePathname } from "@/i18n/routing";
import { useTheme } from "next-themes";
import { useVenue } from "@/components/VenueProvider";
import { useTranslations } from "next-intl";
import { ArrowLeftRight } from "lucide-react";
import { PalettePicker } from "@/core/layouts/dashboard/PalettePicker";
import React from "react";

export function Navbar() {
    const { resolvedTheme } = useTheme();
    const venue = useVenue();
    const pathname = usePathname();
    const t = useTranslations();
    const isCafe = pathname === "/caffe-menu";
    const isRestaurant = pathname === "/restaurant-menu";
    const [failedLogo, setFailedLogo] = useState<string>();
    const logo = resolvedTheme === "dark" ? venue?.icon_dark || venue?.icon : venue?.icon || venue?.icon_dark;
    const name = venue?.name_fa || t("Global.appName");
    const switchLabel = t(isCafe ? "FirstPage.restaurant" : "FirstPage.caffe");

    return (
        <header className="page-gutter relative flex items-center justify-between gap-2 border-b border-border/70 bg-background py-3 text-foreground sm:py-4">
            <span
                aria-hidden
                className="pointer-events-none absolute inset-x-0 -bottom-px h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent"
            />

            <Link
                href="/"
                className="venue-title bg-primary group inline-flex min-h-12 min-w-0 max-w-[58%] items-center overflow-hidden rounded-xl border border-border/70 px-3 py-1.5 shadow-[0_1px_2px_rgb(0_0_0/0.04)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary motion-safe:transition-[border-color,box-shadow] hover:border-primary/50 hover:shadow-[0_2px_12px_hsl(var(--primary)/0.1)] sm:max-w-none"
            >
                {logo && logo !== failedLogo ? (
                    <Image
                        src={logo}
                        alt={name}
                        onError={() => setFailedLogo(logo)}
                        width={100}
                        height={48}
                        unoptimized
                        loading="eager"
                        className="h-9 w-auto max-w-[5.5rem] object-contain sm:h-11 sm:max-w-[10rem]"
                    />
                ) : (
                    <bdi className="truncate text-primary-foreground">{name}</bdi>
                )}
            </Link>

            <div className="flex shrink-0 items-center gap-1 rounded-full border border-border/70 bg-card p-1 shadow-[0_1px_2px_rgb(0_0_0/0.04)]">
                {venue?.has_restaurant && (isCafe || isRestaurant) && (
                    <>
                        <Link
                            href={isCafe ? "/restaurant-menu" : "/caffe-menu"}
                            prefetch={false}
                            aria-label={switchLabel}
                            className="inline-flex min-h-9 min-w-9 items-center justify-center gap-1 rounded-full bg-primary px-2.5 text-sm font-bold text-primary-foreground shadow-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary motion-safe:transition-[filter,transform] hover:brightness-110 active:scale-[0.97] motion-reduce:transition-none sm:px-4"
                        >
                            <ArrowLeftRight aria-hidden className="size-4 shrink-0 rtl:rotate-180" />
                            <span className="text-xs md:text-sm">{switchLabel}</span>
                        </Link>
                        <span aria-hidden className="mx-0.5 h-5 w-px bg-border" />
                    </>
                )}
                <ModeToggle />
                <PalettePicker />
                <LanguageSwitcher />
            </div>
        </header>
    );
}
