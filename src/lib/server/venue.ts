import { cache } from "react";
import { menuPhotoSrc } from "./foodPhoto";
import { headers } from "next/headers";
import { GET_COFFEE_MENU, GET_USER_HOME } from "@/lib/utils/apiRoutes";
import type { MenuCategory } from "@/lib/utils/menuTypes";
import type { Venue } from "@/components/VenueProvider";

// Venue = first label of the host.
// ponytail: breaks on localhost / www. / custom domains; add a username env override if that matters.
const getUsername = async () => {
    const h = await headers();
    return (h.get("x-forwarded-host") ?? h.get("host") ?? "").split(".")[0];
};

async function getJson<T>(url: string, fresh = false): Promise<T | null> {
    try {
        const res = await fetch(url, fresh ? { cache: "no-store" } : { next: { revalidate: 60 } });
        return res.ok ? ((await res.json()).data as T) : null;
    } catch {
        return null;
    }
}

// cache(): layout and page share one fetch per request
export const getVenue = cache(async () => getJson<Venue>(`${GET_USER_HOME}${await getUsername()}`));

export const getMenu = async (menuType: 1 | 2, fresh = false) => {
    const menu = await getJson<MenuCategory[]>(
        `${GET_COFFEE_MENU}?username=${await getUsername()}&menu_type=${menuType}`,
        fresh
    );
    if (!menu) return null;
    return menu.map((category) => ({
        ...category,
        foods: category.foods.map((food) => ({ ...food, image: menuPhotoSrc(food.image) })),
    }));
};
