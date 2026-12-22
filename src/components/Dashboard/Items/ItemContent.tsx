import Image from "next/image";
import { Pencil, Star, Utensils } from "lucide-react";
import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import type { Food } from "@/lib/hooks/useFoods";
import { useEditItemStore } from "@/lib/utils/useEditItemStore";
import useUserStore from "@/lib/utils/userStore";

export function ItemContent({ food }: { food: Food }) {
    const t = useTranslations("Items");
    const locale = useLocale();
    const [failed, setFailed] = useState<string | null>(null);
    const openEditDialog = useEditItemStore((state) => state.openEditDialog);
    const isAdmin = useUserStore((state) => state.user.role === "admin");
    const title = locale === "en" ? food.name?.trim() || food.name_fa : food.name_fa;
    const price = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }).format(Number(food.price));

    return (
        <button
            id={`item-row-${food.id}`}
            type="button"
            onClick={() => openEditDialog(food.id)}
            className="group flex w-full items-center gap-3 rounded-[1.25rem] p-2 text-start hover:bg-accent/40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary motion-safe:transition-colors sm:gap-5 sm:p-4"
        >
            <span className="relative grid size-16 shrink-0 place-items-center overflow-hidden rounded-2xl bg-muted sm:size-24">
                {food.image && food.image !== failed ? (
                    <Image
                        src={food.image}
                        alt=""
                        fill
                        unoptimized
                        className="object-cover motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-105"
                        onError={() => setFailed(food.image)}
                    />
                ) : (
                    <Utensils aria-hidden className="size-6 text-muted-foreground" />
                )}
            </span>
            <span className="flex min-w-0 flex-1 flex-col gap-2 [overflow-wrap:anywhere] sm:flex-row sm:items-center sm:justify-between sm:gap-5">
                <span className="min-w-0">
                    <span className="flex items-center gap-2 font-semibold sm:text-lg">
                        <bdi className="line-clamp-2">{title}</bdi>
                        {food.is_recommended && (
                            <Star aria-label={t("featured")} className="size-4 shrink-0 fill-current text-primary" />
                        )}
                    </span>
                    {isAdmin && food.username && <bdi className="block text-sm font-medium">{food.username}</bdi>}
                    {food.category_name_fa && (
                        <bdi className="block truncate text-sm text-muted-foreground">{food.category_name_fa}</bdi>
                    )}
                    {food.description && (
                        <span dir="auto" className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                            {food.description}
                        </span>
                    )}
                </span>
                <span className="font-semibold tabular-nums text-primary sm:max-w-[35%] sm:shrink-0">
                    <bdi>{price}</bdi> <span className="text-xs">{t("unit")}</span>
                </span>
            </span>
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-secondary text-secondary-foreground sm:size-11">
                <Pencil aria-hidden className="size-4" />
                <span className="sr-only">{t("edit")}</span>
            </span>
        </button>
    );
}
