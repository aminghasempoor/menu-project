"use client";

import { useState } from "react";
import type { UseFormReturn } from "react-hook-form";
import { useTranslations } from "next-intl";
import { CirclePlus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Drawer, DrawerClose, DrawerContent, DrawerTitle, DrawerTrigger } from "@/components/ui/drawer";
import { useMediaQuery } from "@/hooks/use-media-query";
import { useEditItemStore } from "@/lib/utils/useEditItemStore";
import type { AddItemFormValues } from "./Create/AddItem";
import ItemForm from "./ItemForm";

export type ItemFormProps = {
    isEdit?: boolean;
    form: UseFormReturn<AddItemFormValues>;
    onSubmit: (values: AddItemFormValues) => void;
};

type PanelProps = Omit<ItemFormProps, "onSubmit"> & {
    onSubmit: (values: AddItemFormValues) => Promise<boolean>;
};

export default function ItemPanel(props: PanelProps) {
    const t = useTranslations("Items");
    const desktop = useMediaQuery("(min-width: 768px)");
    const [adding, setAdding] = useState(false);
    const closeEdit = useEditItemStore((state) => state.closeEditDialog);
    const id = useEditItemStore((state) => state.id);
    const title = props.isEdit ? t("editItem") : t("add_item");
    const open = props.isEdit || adding;

    function changeOpen(next: boolean) {
        if (next) useEditItemStore.setState({ saved: false });
        if (!props.isEdit) setAdding(next);
        else if (!next) closeEdit();
    }

    function restoreFocus(event: Event) {
        if (!props.isEdit) return;
        const row =
            useEditItemStore.getState().id === null
                ? document.getElementById("item-search")
                : document.getElementById(`item-row-${id}`);
        if (row) {
            event.preventDefault();
            row.focus();
        }
    }

    async function save(values: AddItemFormValues) {
        if (useEditItemStore.getState().isLoadingData) return;
        if (!(await props.onSubmit(values))) return;
        useEditItemStore.setState({ saved: true });
        if (props.isEdit) {
            if (useEditItemStore.getState().id === id) closeEdit();
        } else {
            props.form.reset();
            setAdding(false);
        }
    }

    const trigger = (
        <Button type="button" className="min-h-12 rounded-full px-5 font-semibold motion-reduce:transition-none">
            <CirclePlus aria-hidden />
            {t("add_item")}
        </Button>
    );
    const close = (
        <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={t("close")}
            className="size-11 rounded-full bg-muted motion-reduce:transition-none"
        >
            <X aria-hidden />
        </Button>
    );
    const header = "flex shrink-0 items-center justify-between gap-3 border-b px-5 py-3";

    if (desktop) {
        return (
            <Dialog open={open} onOpenChange={changeOpen}>
                {!props.isEdit && <DialogTrigger asChild>{trigger}</DialogTrigger>}
                <DialogContent
                    aria-describedby={undefined}
                    onCloseAutoFocus={restoreFocus}
                    className="flex max-h-[90dvh] max-w-[min(94vw,48rem)] flex-col gap-0 overflow-hidden bg-card p-0 text-card-foreground sm:rounded-3xl"
                >
                    <div className={header}>
                        <DialogTitle className="text-xl">{title}</DialogTitle>
                        <DialogClose asChild>{close}</DialogClose>
                    </div>
                    <div className="min-h-0 overflow-y-auto overscroll-contain p-4">
                        <ItemForm {...props} onSubmit={save} />
                    </div>
                </DialogContent>
            </Dialog>
        );
    }

    return (
        <Drawer open={open} onOpenChange={changeOpen} shouldScaleBackground={false}>
            {!props.isEdit && <DrawerTrigger asChild>{trigger}</DrawerTrigger>}
            <DrawerContent
                aria-describedby={undefined}
                onCloseAutoFocus={restoreFocus}
                className="mx-auto max-h-[92dvh] w-full max-w-md rounded-t-3xl bg-card text-card-foreground"
            >
                <div className={header}>
                    <DrawerTitle>{title}</DrawerTitle>
                    <DrawerClose asChild>{close}</DrawerClose>
                </div>
                <div className="min-h-0 overflow-y-auto overscroll-contain pt-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
                    <ItemForm {...props} onSubmit={save} />
                </div>
            </DrawerContent>
        </Drawer>
    );
}
