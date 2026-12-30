"use client";

import axios from "axios";
import useSWR from "swr";
import type { Venue } from "@/components/VenueProvider";
import { menuPhotoSrc } from "@/lib/server/foodPhoto";
import { GET_COFFEE_MENU, GET_USER_HOME } from "@/lib/utils/apiRoutes";
import type { MenuCategory } from "@/lib/utils/menuTypes";

const options = { revalidateOnFocus: false, shouldRetryOnError: false };

function username() {
    return encodeURIComponent(window.location.hostname.split(".")[0]);
}

export function usePublicVenue() {
    return useSWR(
        GET_USER_HOME,
        async (url) => {
            const { data } = await axios.get<{ data: Venue }>(url + username());
            if (!data?.data) throw new Error("Missing venue");
            return data.data;
        },
        options
    );
}

export function usePublicMenu(menuType: 1 | 2) {
    return useSWR(
        [GET_COFFEE_MENU, menuType],
        async ([url, type]) => {
            const { data } = await axios.get<{ data: MenuCategory[] }>(
                `${url}?username=${username()}&menu_type=${type}`
            );
            return data.data.map((category) => ({
                ...category,
                foods: category.foods.map((food) => ({ ...food, image: menuPhotoSrc(food.image) })),
            }));
        },
        options
    );
}
