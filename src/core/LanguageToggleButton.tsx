"use client";

import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { usePathname, useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Earth } from "lucide-react";
import Cookies from "js-cookie";

const LanguageSwitcher = () => {
    const t = useTranslations("MenuControls");
    const router = useRouter();
    const pathname = usePathname();
    const locales = ["en", "fa"];

    const segments = pathname.split("/").filter(Boolean);
    const currentLocale = locales.includes(segments[0]) ? segments[0] : "fa";

    const changeLanguage = (locale: string) => {
        // ذخیره locale در کوکی
        Cookies.set("NEXT_LOCALE", locale);

        const newSegments = [...segments];
        if (locales.includes(newSegments[0])) {
            newSegments.shift();
        }
        const newPath = `/${locale}/${newSegments.join("/")}`;
        router.push(newPath);
    };

    return (
        <DropdownMenu dir={currentLocale === "fa" ? "rtl" : "ltr"}>
            <DropdownMenuTrigger
                className="flex min-h-11 min-w-11 items-center justify-center gap-1 rounded-full px-2 text-sm hover:bg-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
            >
                <span className="sr-only">{t("language")} </span>
                <span>{currentLocale === "en" ? "En" : "فارسی"}</span>
                <Earth aria-hidden className="size-4 sm:size-5" />
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-32 rounded-2xl motion-reduce:!animate-none">
                {locales.map((locale) => (
                    <DropdownMenuItem
                        className="min-h-11 cursor-pointer rounded-xl"
                        key={locale}
                        onClick={() => changeLanguage(locale)}
                    >
                        {locale === "en" ? "English" : "فارسی"}
                    </DropdownMenuItem>
                ))}
            </DropdownMenuContent>
        </DropdownMenu>
    );
};

export default LanguageSwitcher;
