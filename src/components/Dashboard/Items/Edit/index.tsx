"use client";
import { useMenuType } from "@/lib/hooks/useMenuType";
import React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { addItemSchema } from "@/lib/utils/schemas";
import { useTranslations } from "next-intl";
import { z } from "zod";
import { GET_EDIT_ITEM } from "@/lib/utils/apiRoutes";
import useRequest from "@/lib/hooks/useRequest";
import dynamic from "next/dynamic";
import { useEditItemStore } from "@/lib/utils/useEditItemStore";
import { showItemErrors } from "../itemErrors";
import useFoods from "@/lib/hooks/useFoods";

const ItemPanel = dynamic(() => import("../ItemPanel"), { ssr: false });

export type EditItemFormValues = z.infer<ReturnType<typeof addItemSchema>>;

export interface EditItemProps {
    id?: number;
    name?: string | null;
    name_fa: string;
    price: string;
    ingredients: string;
    description: string | null;
    menu_type: string | number;
    is_recommended: boolean;
    image: string | null;
    category_id: string | number;
}

export function EditItem({ data }: { data: EditItemProps }) {
    const t = useTranslations("Items");
    const menuType = useMenuType();
    const requestServer = useRequest({ notification: false, auth: true });
    const editID = useEditItemStore((state) => state.id);
    const setLoadingData = useEditItemStore((state) => state.setLoadingData);
    const schema = addItemSchema(t, true);
    type EditItemFormValues = z.infer<typeof schema>;
    const { mutateFoods } = useFoods();

    const form = useForm<EditItemFormValues>({
        resolver: zodResolver(schema),
        mode: "onBlur",
        defaultValues: {
            name: data.name ?? "",
            name_fa: data.name_fa || "",
            price: data.price || "",
            ingredients: data.ingredients || "",
            description: data.description || "",
            is_recommended: data.is_recommended || false,
            image: data.image || undefined,
            menu_type: String(data.menu_type ?? menuType),
            category_id: String(data.category_id ?? ""),
        },
    });

    async function onSubmit(values: EditItemFormValues) {
        setLoadingData(true);
        const formData = new FormData();

        Object.entries(values).forEach(([key, value]) => {
            if (key === "image") {
                if (value instanceof File) {
                    formData.append("image", value);
                }
            } else if (typeof value === "boolean") {
                formData.append(key, value ? "1" : "0");
            } else if (value !== undefined && value !== null) {
                formData.append(key, value);
            }
        });

        try {
            await requestServer(`${GET_EDIT_ITEM}/${editID}`, "post", {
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

    return <ItemPanel isEdit form={form} onSubmit={onSubmit} />;
}
