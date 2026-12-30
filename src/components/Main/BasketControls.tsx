"use client";

import { Minus, Plus, Trash2 } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import { useRef } from "react";
import { useBasket } from "@/components/BasketProvider";
import type { Food } from "@/lib/utils/menuTypes";

const button =
    "grid size-11 shrink-0 place-items-center rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-current motion-safe:transition-transform motion-safe:active:scale-90";

type BasketControlsProps = {
    food: Pick<Food, "id" | "user_id" | "name" | "name_fa" | "price"> & Partial<Pick<Food, "is_available">>;
    title: string;
    onRemove?: () => void;
};

export function BasketControls({ food, title, onRemove }: BasketControlsProps) {
    const t = useTranslations("Basket");
    const format = useFormatter();
    const plus = useRef<HTMLButtonElement>(null);
    const ready = useBasket((state) => state.ready);
    const count = useBasket((state) => state.items.find((item) => item.id === food.id)?.quantity ?? 0);
    const add = useBasket((state) => state.add);
    const decrement = useBasket((state) => state.decrement);
    const labels = useTranslations("Items");
    const soldOut = food.is_available === false;

    if (soldOut && !onRemove) {
        return (
            <span className="inline-flex min-h-10 items-center rounded-full border border-white/20 bg-zinc-900 px-4 text-sm font-bold text-white shadow-sm">
                {labels("soldOut")}
            </span>
        );
    }

    return (
        <div
            className="relative flex items-center justify-end overflow-hidden rounded-full bg-primary text-primary-foreground shadow-sm motion-safe:transition-[width] motion-safe:duration-200"
            style={{ width: count ? 120 : 44 }}
        >
            {count > 0 && (
                <>
                    <button
                        type="button"
                        className={button}
                        aria-label={t(count === 1 ? "remove" : "decrease", { title })}
                        onClick={() => {
                            if (count === 1) {
                                if (onRemove) onRemove();
                                else plus.current?.focus({ preventScroll: true });
                            }
                            decrement(food.id);
                        }}
                    >
                        {count === 1 ? <Trash2 aria-hidden size={17} /> : <Minus aria-hidden size={18} />}
                    </button>
                    <span aria-hidden className="w-8 shrink-0 overflow-hidden text-center text-sm font-bold">
                        {format.number(count)}
                    </span>
                </>
            )}
            <button
                ref={plus}
                type="button"
                disabled={!ready || soldOut}
                className={`${button} disabled:cursor-not-allowed disabled:opacity-40`}
                aria-label={t(count ? "increase" : "add", { title })}
                onClick={() => add(food)}
            >
                <Plus aria-hidden size={20} />
            </button>
            <span role="status" className="sr-only">
                {count > 0 && t("quantity", { title, count })}
            </span>
        </div>
    );
}
