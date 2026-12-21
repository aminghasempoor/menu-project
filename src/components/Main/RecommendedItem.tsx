import Image from "next/image";
import { ArrowUpRight, Star } from "lucide-react";
import { useState } from "react";
import { useTranslations } from "next-intl";

export function RecommendedItem({
    picture,
    title,
    description,
    price,
}: {
    picture: string;
    title: string;
    description: string;
    price: string;
}) {
    const t = useTranslations("RecommendedItem");
    const [failedPicture, setFailedPicture] = useState<string | null>(null);

    return (
        <span className="group relative isolate flex h-full min-h-80 flex-col items-start justify-between gap-16 overflow-hidden rounded-3xl bg-[#171311] p-5 text-start text-[#fff6e6] sm:p-6">
            {picture && picture !== failedPicture && (
                <Image
                    src={picture}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 60vw, 90vw"
                    onError={() => setFailedPicture(picture)}
                    className="-z-20 object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-out [@media(hover:hover)]:motion-safe:group-hover:scale-105"
                />
            )}
            <span aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-black via-black/60 to-black/10" />
            <span className="inline-flex items-center gap-2 rounded-full bg-[#efbf80] px-3 py-1.5 text-sm font-bold text-[#171311]">
                <Star aria-hidden size={14} fill="currentColor" />
                {t("name")}
            </span>
            <span className="flex w-full flex-col gap-2 [overflow-wrap:anywhere]">
                <bdi className="line-clamp-2 text-3xl font-bold leading-snug">{title}</bdi>
                {description && (
                    <bdi className="line-clamp-2 font-pinar text-sm leading-6 text-white/90">{description}</bdi>
                )}
                <span className="mt-1 flex items-center justify-between gap-3">
                    <span className="text-lg font-bold tabular-nums text-[#efbf80]">
                        <bdi>{price}</bdi> <span className="text-sm font-normal">{t("unit")}</span>
                    </span>
                    <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[#fff6e6] text-[#171311]">
                        <ArrowUpRight aria-hidden size={18} className="rtl:-scale-x-100" />
                    </span>
                </span>
            </span>
        </span>
    );
}
