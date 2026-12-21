"use client";
import { useMenuType } from "@/lib/hooks/useMenuType";
import React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { addItemSchema } from "@/lib/utils/schemas";
import { useTranslations } from "next-intl";
import { z } from "zod";
import { CREATE_ITEM } from "@/lib/utils/apiRoutes";
import useRequest from "@/lib/hooks/useRequest";
import dynamic from "next/dynamic";
import { useEditItemStore } from "@/lib/utils/useEditItemStore";
import { showItemErrors } from "../itemErrors";
import useFoods from "@/lib/hooks/useFoods";

const ItemPanel = dynamic(() => import("../ItemPanel"), { ssr: false });

export type AddItemFormValues = z.infer<ReturnType<typeof addItemSchema>>;

export function AddItem() {
    const t = useTranslations("Items");
    const menuType = useMenuType();
    const requestServer = useRequest({ notification: false, auth: true });
    const setLoadingData = useEditItemStore((state) => state.setLoadingData);
    const schema = addItemSchema(t);
    type AddItemFormValues = z.infer<typeof schema>;
    const { mutateFoods } = useFoods();

    const form = useForm<AddItemFormValues>({
        resolver: zodResolver(schema),
        mode: "all",
        defaultValues: {
            name: "",
            name_fa: "",
            price: "",
            ingredients: "",
            description: "",
            is_recommended: false,
            image: undefined,
            category_id: "",
            menu_type: menuType,
        },
    });

    async function onSubmit(values: AddItemFormValues) {
        setLoadingData(true);
        const formData = new FormData();
        Object.entries({ ...values, menu_type: menuType }).forEach(([key, value]) => {
            if (value instanceof File) {
                formData.append(key, value);
            } else if (typeof value === "boolean") {
                formData.append(key, value ? "1" : "0");
            } else if (value !== undefined && value !== null) {
                formData.append(key, value);
            }
        });
        try {
            await requestServer(CREATE_ITEM, "post", {
                data: formData,
            });
            void mutateFoods();
            return true;
        } catch (error) {
            showItemErrors(error, form.setError, t("saveError"));
            return false;
        } finally {
            setLoadingData(false);
        }
    }

    return <ItemPanel form={form} onSubmit={onSubmit} />;
}
