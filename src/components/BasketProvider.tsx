"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useStore } from "zustand";
import { createBasket, type Basket } from "@/lib/utils/basket";

const BasketContext = createContext<ReturnType<typeof createBasket> | null>(null);

export function BasketProvider({ venueId, children }: { venueId: number; children: ReactNode }) {
    const [basket] = useState(() => createBasket(venueId));

    useEffect(() => {
        basket.getState().restore();
    }, [basket]);

    return <BasketContext.Provider value={basket}>{children}</BasketContext.Provider>;
}

export function useBasket<T>(selector: (state: Basket) => T) {
    const basket = useContext(BasketContext);
    if (!basket) throw new Error("useBasket requires a BasketProvider");
    return useStore(basket, selector);
}
