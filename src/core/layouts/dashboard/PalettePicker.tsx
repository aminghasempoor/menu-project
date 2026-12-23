"use client";

import { useEffect, useState } from "react";
import { Check, Palette as PaletteIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuLabel,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { isPalette, palettes, paletteStorageKey, type Palette } from "@/lib/utils/palettes";

export function PalettePicker() {
    const t = useTranslations("Palettes");
    const locale = useLocale();
    const [selected, setSelected] = useState<Palette>("default");

    useEffect(() => {
        const current = document.documentElement.dataset.palette;
        if (isPalette(current)) setSelected(current);

        function syncPalette(event: StorageEvent) {
            if (event.key !== paletteStorageKey && event.key !== null) return;
            if (event.storageArea !== window.localStorage) return;
            const next = isPalette(event.newValue) ? event.newValue : "default";
            document.documentElement.dataset.palette = next;
            setSelected(next);
        }

        window.addEventListener("storage", syncPalette);
        return () => window.removeEventListener("storage", syncPalette);
    }, []);

    function choose(value: string) {
        if (!isPalette(value)) return;
        document.documentElement.dataset.palette = value;
        setSelected(value);
        try {
            localStorage.setItem(paletteStorageKey, value);
        } catch {
            // The current page can still preview colors without storage.
        }
    }

    return (
        <DropdownMenu dir={locale === "fa" ? "rtl" : "ltr"}>
            <DropdownMenuTrigger
                aria-label={`${t("title")} — ${t(selected)}`}
                className="grid size-7 shrink-0 place-items-center rounded-full text-primary hover:bg-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary data-[state=open]:bg-accent motion-safe:transition-transform motion-safe:active:scale-90"
            >
                <PaletteIcon aria-hidden className="size-5" />
            </DropdownMenuTrigger>
            <DropdownMenuContent
                align="end"
                collisionPadding={8}
                sideOffset={8}
                className="max-h-[var(--radix-dropdown-menu-content-available-height)] w-72 max-w-[calc(100vw-1rem)] overflow-y-auto overscroll-contain rounded-2xl p-2 shadow-xl motion-reduce:!animate-none"
            >
                <DropdownMenuLabel className="px-3 text-muted-foreground">{t("title")}</DropdownMenuLabel>
                <DropdownMenuRadioGroup value={selected} onValueChange={choose} aria-label={t("title")}>
                    {palettes.map((name) => (
                        <DropdownMenuRadioItem
                            key={name}
                            value={name}
                            onSelect={(event) => event.preventDefault()}
                            className="min-h-12 cursor-pointer gap-3 rounded-xl px-3 [&>span:first-child]:hidden focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring data-[state=checked]:bg-secondary data-[state=checked]:font-semibold motion-reduce:transition-none"
                        >
                            <span
                                aria-hidden
                                data-palette={name}
                                className="flex items-center gap-1 rounded-full border bg-card p-1"
                            >
                                <span className="size-4 rounded-full bg-primary" />
                                <span className="size-4 rounded-full bg-accent" />
                                <span className="size-4 rounded-full border bg-background" />
                            </span>
                            {t(name)}
                            {selected === name && <Check aria-hidden className="ms-auto size-4 text-primary" />}
                        </DropdownMenuRadioItem>
                    ))}
                </DropdownMenuRadioGroup>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
