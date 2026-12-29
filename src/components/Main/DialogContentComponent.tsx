import { BasketControls } from "./BasketControls";
import { useState } from "react";
import MenuPhoto from "@/components/MenuPhoto";
import { Star, X } from "lucide-react";
import { useTranslations } from "next-intl";
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { CardContentComponent } from "./CardContentComponent";
import { RecommendedItem } from "./RecommendedItem";
import type { FoodDetailsProps } from "./CardItems";

export function DialogContentComponent({
    food,
    picture,
    title,
    description,
    price,
    ingredients,
    recommended,
}: FoodDetailsProps) {
    const t = useTranslations("Items");
    const badge = useTranslations("RecommendedItem");
    const [failedPicture, setFailedPicture] = useState<string | null>(null);
    const showPhoto = picture && picture !== failedPicture;
    const Card = recommended && food.is_available !== false ? RecommendedItem : CardContentComponent;

    return (
        <Dialog>
            <DialogTrigger className="h-full w-full rounded-3xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary">
                <Card picture={picture} title={title} description={description} price={price} />
            </DialogTrigger>
            <DialogContent
                className={`max-h-[85dvh] w-[92vw] gap-0 overflow-hidden bg-card p-0 text-card-foreground sm:rounded-3xl ${
                    showPhoto ? "max-w-4xl grid-cols-2" : "max-w-lg"
                }`}
            >
                <DialogClose
                    aria-label={t("close")}
                    className="absolute end-4 top-4 z-10 grid size-11 place-items-center rounded-full bg-secondary text-secondary-foreground hover:bg-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
                >
                    <X aria-hidden size={20} />
                </DialogClose>
                {showPhoto && (
                    <div className="relative min-h-[min(28rem,80dvh)] bg-muted">
                        <MenuPhoto
                            src={picture}
                            sizes="(min-width: 976px) 448px, 46vw"
                            onError={() => setFailedPicture(picture)}
                        />
                    </div>
                )}
                <div className="max-h-[85dvh] overflow-y-auto overscroll-contain px-8 pb-9 pt-20 text-start [overflow-wrap:anywhere]">
                    {recommended && food.is_available !== false && (
                        <p className="mb-4 flex items-center gap-2 text-sm font-bold text-primary">
                            <Star aria-hidden size={16} fill="currentColor" />
                            {badge("name")}
                        </p>
                    )}
                    <DialogTitle className="text-4xl font-bold leading-snug">
                        <bdi>{title}</bdi>
                    </DialogTitle>
                    <DialogDescription
                        className={description ? "mt-4 whitespace-pre-line font-pinar text-base leading-8" : "sr-only"}
                    >
                        <bdi>{description || title}</bdi>
                    </DialogDescription>
                    {ingredients?.trim() && (
                        <div className="mt-6">
                            <h3 className="text-lg font-bold">{t("ingredient")}</h3>
                            <p className="mt-1 whitespace-pre-line font-pinar text-sm leading-7 text-muted-foreground">
                                <bdi>{ingredients}</bdi>
                            </p>
                        </div>
                    )}
                    <div className="mt-8 border-t border-border pt-5 flex flex-wrap items-center justify-between gap-3">
                        <p
                            className={`min-w-0 text-2xl font-bold tabular-nums [overflow-wrap:anywhere] ${food.is_available === false ? "text-muted-foreground" : "text-primary"}`}
                        >
                            <bdi>{price}</bdi> <span className="text-base font-normal">{t("unit")}</span>
                        </p>
                        <div className="flex w-[120px] shrink-0 justify-end">
                            <BasketControls food={food} title={title} />
                        </div>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
