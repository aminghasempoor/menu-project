"use client";
import { useMediaQuery } from "@/hooks/use-media-query";
import { DialogContentComponent } from "./DialogContentComponent";
import { DrawerContentComponent } from "./DrawerContentComponent";

export type FoodDetailsProps = {
    picture: string;
    title: string;
    description: string;
    ingredients: string;
    price: string;
    recommended?: boolean;
};

export function CardItems(props: FoodDetailsProps) {
    const isDesktop = useMediaQuery("(min-width: 768px)");
    return isDesktop ? <DialogContentComponent {...props} /> : <DrawerContentComponent {...props} />;
}
