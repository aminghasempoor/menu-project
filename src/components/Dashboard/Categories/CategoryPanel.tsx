"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { isAxiosError } from "axios";
import { z } from "zod";
import { addCategorySchema } from "@/lib/utils/schemas";
import { CREATE_CATEGORIES, GET_EDIT_CATEGORY } from "@/lib/utils/apiRoutes";
import useCategories from "@/lib/hooks/useCategories";
import useRequest from "@/lib/hooks/useRequest";
import { useMenuType } from "@/lib/hooks/useMenuType";
import { useTranslations } from "next-intl";
import { CirclePlus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Drawer, DrawerClose, DrawerContent, DrawerTitle, DrawerTrigger } from "@/components/ui/drawer";
import { useMediaQuery } from "@/hooks/use-media-query";
import { useEditCategoryStore } from "@/lib/utils/useEditCategoryStore";
import type { EditItemProps } from "./Edit";
import CategoryForm from "./CategoryForm";

export type CategoryValues = z.infer<ReturnType<typeof addCategorySchema>>;

export default function CategoryPanel({ data }: { data?: EditItemProps }) {
    const t = useTranslations("Categories");
    const desktop = useMediaQuery("(min-width: 768px)");
    const [adding, setAdding] = useState(false);
    const open = !!data || adding;
    const menuType = useMenuType();
    const { mutateCategories } = useCategories();
    const request = useRequest({ auth: true, failed: { notification: { show: false } } });
    const form = useForm<CategoryValues>({
        resolver: zodResolver(addCategorySchema(t)),
        mode: "onBlur",
        defaultValues: { name_fa: data?.name_fa ?? "", name: data?.name ?? "" },
    });
    const title = data ? t("editCategory") : t("add_item");

    async function save(values: CategoryValues) {
        const current = useEditCategoryStore.getState();
        if (current.isLoadingData || (data && (!current.isOpen || current.id !== data.id))) return;
        current.setLoadingData(true);
        try {
            await request(data ? `${GET_EDIT_CATEGORY}/${data.id}` : CREATE_CATEGORIES, "post", {
                data: { ...values, menu_type: data ? String(data.menu_type) : menuType },
            });
            if (!data) {
                form.reset();
                setAdding(false);
            } else if (useEditCategoryStore.getState().id === data.id) {
                current.closeEditDialog();
            }
            void mutateCategories();
        } catch (error) {
            const response = isAxiosError(error) ? error.response : undefined;
            const errors = response?.status === 422 ? response.data?.errors : undefined;
            let focused = false;
            for (const field of ["name_fa", "name"] as const) {
                const messages = errors?.[field];
                if (!Array.isArray(messages) || typeof messages[0] !== "string" || !messages[0].trim()) continue;
                form.setError(field, { type: "server", message: messages[0] }, { shouldFocus: !focused });
                focused = true;
            }
            if (!focused) form.setError("root.server", { type: "server", message: t("saveError") });
        } finally {
            current.setLoadingData(false);
        }
    }

    function changeOpen(next: boolean) {
        if (!next && form.formState.isSubmitting) return;
        if (!data) setAdding(next);
        else if (!next) useEditCategoryStore.getState().closeEditDialog();
    }

    function restoreFocus(event: Event) {
        if (!data) return;
        event.preventDefault();
        const { id, isOpen } = useEditCategoryStore.getState();
        if (isOpen) return;
        (document.getElementById(`category-row-${id}`) ?? document.getElementById("category-search"))?.focus();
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
                {!data && <DialogTrigger asChild>{trigger}</DialogTrigger>}
                <DialogContent
                    aria-describedby={undefined}
                    onCloseAutoFocus={restoreFocus}
                    className="flex max-h-[90dvh] max-w-lg flex-col gap-0 overflow-hidden bg-card p-0 text-card-foreground sm:rounded-3xl"
                >
                    <div className={header}>
                        <DialogTitle className="text-xl">{title}</DialogTitle>
                        <DialogClose asChild>{close}</DialogClose>
                    </div>
                    <div className="min-h-0 overflow-y-auto overscroll-contain py-3">
                        <CategoryForm form={form} onSubmit={save} originalName={data?.name_fa} />
                    </div>
                </DialogContent>
            </Dialog>
        );
    }

    return (
        <Drawer open={open} onOpenChange={changeOpen} shouldScaleBackground={false}>
            {!data && <DrawerTrigger asChild>{trigger}</DrawerTrigger>}
            <DrawerContent
                aria-describedby={undefined}
                onCloseAutoFocus={restoreFocus}
                className="mx-auto max-h-[92dvh] w-full max-w-md rounded-t-3xl bg-card text-card-foreground"
            >
                <div className={header}>
                    <DrawerTitle>{title}</DrawerTitle>
                    <DrawerClose asChild>{close}</DrawerClose>
                </div>
                <div className="min-h-0 overflow-y-auto overscroll-contain pb-[max(1rem,env(safe-area-inset-bottom))]">
                    <CategoryForm form={form} onSubmit={save} originalName={data?.name_fa} />
                </div>
            </DrawerContent>
        </Drawer>
    );
}
