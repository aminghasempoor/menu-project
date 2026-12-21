"use client";
import { useLocale, useTranslations } from "next-intl";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";

import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function ModeToggle() {
    const { setTheme, theme, resolvedTheme } = useTheme();
    const t = useTranslations("MenuControls");
    const locale = useLocale();
    const Icon = resolvedTheme === "light" ? Moon : Sun;

    return (
        <DropdownMenu dir={locale === "fa" ? "rtl" : "ltr"}>
            <DropdownMenuTrigger
                aria-label={t("theme")}
                className="grid size-11 place-items-center rounded-full hover:bg-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
            >
                <Icon aria-hidden className="size-5" />
            </DropdownMenuTrigger>
            <DropdownMenuContent className="rounded-2xl motion-reduce:!animate-none">
                <DropdownMenuRadioGroup value={theme} onValueChange={setTheme}>
                    {(["light", "dark", "system"] as const).map((value) => (
                        <DropdownMenuRadioItem key={value} value={value} className="min-h-11 rounded-xl">
                            {t(value)}
                        </DropdownMenuRadioItem>
                    ))}
                </DropdownMenuRadioGroup>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
