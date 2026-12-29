import { BasketControls } from "./BasketControls";
import { useState } from "react";
import MenuPhoto from "@/components/MenuPhoto";
import { Star, X } from "lucide-react";
import { useTranslations } from "next-intl";
import {
    Drawer,
    DrawerClose,
    DrawerContent,
    DrawerDescription,
    DrawerTitle,
    DrawerTrigger,
} from "@/components/ui/drawer";
import { CardContentComponent } from "./CardContentComponent";
import { RecommendedItem } from "./RecommendedItem";
import type { FoodDetailsProps } from "./CardItems";

export function DrawerContentComponent({
    food,
    picture,
    title,
    description,
    ingredients,
    price,
    recommended,
}: FoodDetailsProps) {
    const t = useTranslations("Items");
    const badge = useTranslations("RecommendedItem");
    const [failedPicture, setFailedPicture] = useState<string | null>(null);
    const Card = recommended && food.is_available !== false ? RecommendedItem : CardContentComponent;

    return (
        <Drawer shouldScaleBackground={false}>
            <DrawerTrigger className="h-full w-full rounded-3xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary">
                <Card picture={picture} title={title} description={description} price={price} />
            </DrawerTrigger>
            <DrawerContent className="mx-auto max-h-[92dvh] w-full max-w-lg overflow-hidden rounded-t-3xl bg-card text-card-foreground">
                <div className="flex shrink-0 items-center justify-between gap-3 px-5 py-2">
                    {recommended && food.is_available !== false && (
                        <span className="flex items-center gap-2 text-sm font-bold text-primary">
                            <Star aria-hidden size={16} fill="currentColor" />
                            {badge("name")}
                        </span>
                    )}
                    <DrawerClose
                        aria-label={t("close")}
                        className="ms-auto grid size-11 shrink-0 place-items-center rounded-full bg-secondary text-secondary-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
                    >
                        <X aria-hidden size={20} />
                    </DrawerClose>
                </div>
                <div className="min-h-0 overflow-y-auto overscroll-contain text-start [overflow-wrap:anywhere]">
                    {picture && picture !== failedPicture && (
                        <div className="relative aspect-[16/10] max-h-[34dvh] w-full bg-muted">
                            <MenuPhoto
                                src={picture}
                                sizes="(max-width: 512px) 100vw, 512px"
                                onError={() => setFailedPicture(picture)}
                            />
                        </div>
                    )}
                    <div className="p-5">
                        <DrawerTitle className="text-3xl font-bold leading-snug">
                            <bdi>{title}</bdi>
                        </DrawerTitle>
                        <DrawerDescription
                            className={
                                description ? "mt-3 whitespace-pre-line font-pinar text-base leading-7" : "sr-only"
                            }
                        >
                            <bdi>{description || title}</bdi>
                        </DrawerDescription>
                        {ingredients?.trim() && (
                            <div className="mt-5">
                                <h3 className="text-lg font-bold">{t("ingredient")}</h3>
                                <p className="mt-1 whitespace-pre-line font-pinar text-sm leading-7 text-muted-foreground">
                                    <bdi>{ingredients}</bdi>
                                </p>
                            </div>
                        )}
                    </div>
                </div>
                <div className="shrink-0 border-t border-border px-5 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] text-start flex flex-wrap items-center justify-between gap-3">
                    <p
                        className={`min-w-0 text-2xl font-bold tabular-nums [overflow-wrap:anywhere] ${food.is_available === false ? "text-muted-foreground" : "text-primary"}`}
                    >
                        <bdi>{price}</bdi> <span className="text-base font-normal">{t("unit")}</span>
                    </p>
                    <div data-vaul-no-drag="" className="flex w-[120px] shrink-0 justify-end">
                        <BasketControls food={food} title={title} />
                    </div>
                </div>
            </DrawerContent>
        </Drawer>
    );
}
