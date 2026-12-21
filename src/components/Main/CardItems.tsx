"use client";
import type { Food } from "@/lib/utils/menuTypes";
import { BasketControls } from "./BasketControls";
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

export function CardItems({ food, ...props }: FoodDetailsProps & { food: Food }) {
    const isDesktop = useMediaQuery("(min-width: 768px)");
    return (
        <div className="relative h-full">
            {isDesktop ? <DialogContentComponent {...props} /> : <DrawerContentComponent {...props} />}
            <div
                className={
                    props.recommended ? "absolute bottom-5 end-5 sm:bottom-6 sm:end-6" : "absolute bottom-5 end-5"
                }
            >
                <BasketControls food={food} title={props.title} />
            </div>
        </div>
    );
}
