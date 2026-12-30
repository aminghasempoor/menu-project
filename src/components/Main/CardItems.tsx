"use client";
import type { Food } from "@/lib/utils/menuTypes";
import { BasketControls } from "./BasketControls";
import { useMediaQuery } from "@/hooks/use-media-query";
import { DialogContentComponent } from "./DialogContentComponent";
import { DrawerContentComponent } from "./DrawerContentComponent";

export type FoodDetailsProps = {
    food: Food;
    picture: string;
    title: string;
    description: string;
    ingredients: string;
    price: string;
    recommended?: boolean;
};

export function CardItems(props: FoodDetailsProps) {
    const isDesktop = useMediaQuery("(min-width: 768px)");
    return (
        <div
            className={`relative h-full ${props.food.is_available === false ? "grayscale [&>button]:opacity-70" : ""}`}
        >
            {isDesktop ? <DialogContentComponent {...props} /> : <DrawerContentComponent {...props} />}
            <div
                className={
                    props.recommended ? "absolute bottom-5 end-5 sm:bottom-6 sm:end-6" : "absolute bottom-5 end-5"
                }
            >
                <BasketControls food={props.food} title={props.title} />
            </div>
        </div>
    );
}
