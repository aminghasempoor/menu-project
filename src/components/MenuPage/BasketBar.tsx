"use client";

import { useRef } from "react";
import { BasketControls } from "@/components/Main/BasketControls";
import { ChevronUp, ShoppingBasket, Trash2, X } from "lucide-react";
import { useFormatter, useLocale, useTranslations } from "next-intl";
import { useBasket } from "@/components/BasketProvider";
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import {
    Drawer,
    DrawerClose,
    DrawerContent,
    DrawerDescription,
    DrawerTitle,
    DrawerTrigger,
} from "@/components/ui/drawer";
import { useMediaQuery } from "@/hooks/use-media-query";
import { basketTotals } from "@/lib/utils/basket";
import type { MenuCategory } from "@/lib/utils/menuTypes";

export function BasketBar({ menu }: { menu: MenuCategory[] }) {
    const items = useBasket((state) => state.items);
    const clear = useBasket((state) => state.clear);
    const t = useTranslations("Basket");
    const unit = useTranslations("Items")("unit");
    const labels = useTranslations("Items");
    const soldOut = new Set(
        menu.flatMap((category) => category.foods.filter((food) => food.is_available === false).map((food) => food.id))
    );
    const format = useFormatter();
    const locale = useLocale();
    const desktop = useMediaQuery("(min-width: 768px)");
    const list = useRef<HTMLUListElement>(null);
    const emptied = useRef(false);
    if (!items.length) return null;

    const { count, total } = basketTotals(items);
    const price = (
        <bdi>
            {format.number(total)} {unit}
        </bdi>
    );

    const Trigger = desktop ? DialogTrigger : DrawerTrigger;
    const Content = desktop ? DialogContent : DrawerContent;
    const Title = desktop ? DialogTitle : DrawerTitle;
    const Description = desktop ? DialogDescription : DrawerDescription;
    const Close = desktop ? DialogClose : DrawerClose;
    function onOpenChange(open: boolean) {
        if (open) emptied.current = false;
    }

    const panel = (
        <>
            <Trigger className="pointer-events-auto flex min-h-16 w-full items-center gap-3 rounded-3xl border border-background/30 bg-primary px-4 py-3 text-start text-primary-foreground shadow-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary motion-safe:animate-in motion-safe:slide-in-from-bottom-3 motion-safe:fade-in motion-safe:duration-200">
                <ShoppingBasket aria-hidden className="shrink-0" />
                <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">
                    <span className="block font-bold">{t("view")}</span>
                    <span className="block text-sm">{t("count", { count })}</span>
                </span>
                <span className="max-w-[44%] text-end font-bold tabular-nums [overflow-wrap:anywhere]">{price}</span>
                <ChevronUp aria-hidden className="size-5 shrink-0" />
            </Trigger>
            <Content
                onCloseAutoFocus={(event) => {
                    if (!emptied.current) return;
                    event.preventDefault();
                    document.querySelector<HTMLButtonElement>('nav button[aria-current="location"]')?.focus();
                }}
                className={
                    desktop
                        ? "flex max-h-[85dvh] w-[92vw] max-w-lg flex-col gap-4 rounded-3xl bg-card p-6 text-start text-card-foreground sm:rounded-3xl"
                        : "mx-auto max-h-[92dvh] w-full max-w-lg gap-3 rounded-t-3xl bg-card px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] text-start text-card-foreground"
                }
            >
                <div className="flex items-center justify-between gap-3">
                    <Title className="text-2xl">{t("title")}</Title>
                    <Close
                        aria-label={t("close")}
                        className="grid size-11 shrink-0 place-items-center rounded-full bg-secondary text-secondary-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
                    >
                        <X aria-hidden size={20} />
                    </Close>
                </div>
                <Description>{t("hint")}</Description>
                <ul
                    ref={list}
                    tabIndex={0}
                    aria-label={t("title")}
                    className="min-h-0 divide-y divide-border overflow-y-auto overscroll-contain focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
                >
                    {items.map((item) => {
                        const title = locale === "en" ? item.name?.trim() || item.name_fa : item.name_fa;
                        return (
                            <li
                                key={item.id}
                                className="flex items-start justify-between gap-3 py-4 text-lg font-bold [overflow-wrap:anywhere]"
                            >
                                <div className="min-w-0">
                                    <bdi>{title}</bdi>
                                    {soldOut.has(item.id) && (
                                        <span className="block text-xs font-semibold text-muted-foreground">
                                            {labels("soldOut")}
                                        </span>
                                    )}
                                    <bdi className="mt-1 block text-sm font-normal text-muted-foreground">
                                        {format.number(Number(item.price) * item.quantity)} {unit}
                                    </bdi>
                                </div>
                                <div data-vaul-no-drag="" className="shrink-0">
                                    <BasketControls
                                        food={{ ...item, is_available: !soldOut.has(item.id) }}
                                        title={title}
                                        onRemove={() => {
                                            emptied.current = items.length === 1;
                                            if (!emptied.current) list.current?.focus({ preventScroll: true });
                                        }}
                                    />
                                </div>
                            </li>
                        );
                    })}
                </ul>
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4 font-bold [overflow-wrap:anywhere]">
                    <button
                        type="button"
                        data-vaul-no-drag=""
                        onClick={() => {
                            emptied.current = true;
                            clear();
                        }}
                        className="flex min-h-11 items-center gap-2 rounded-full border border-destructive/40 px-4 text-sm text-destructive focus-visible:outline focus-visible:outline-2 focus-visible:outline-destructive motion-safe:transition-colors hover:bg-destructive/10"
                    >
                        <Trash2 aria-hidden size={17} />
                        {t("clear")}
                    </button>
                    <span className="flex items-center gap-2">
                        <span>{t("total")}</span>
                        {price}
                    </span>
                </div>
            </Content>
        </>
    );

    return (
        <div className="pointer-events-none sticky bottom-0 z-30 mx-auto w-full max-w-md px-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
            {desktop ? (
                <Dialog onOpenChange={onOpenChange}>{panel}</Dialog>
            ) : (
                <Drawer onOpenChange={onOpenChange} autoFocus shouldScaleBackground={false}>
                    {panel}
                </Drawer>
            )}
        </div>
    );
}
