import { createStore } from "zustand/vanilla";
import { z } from "zod";
import type { Food } from "./menuTypes";

const positiveInteger = z.number().int().positive().safe();
const line = z.object({
    id: positiveInteger,
    user_id: positiveInteger,
    name: z.string().nullable(),
    name_fa: z.string().trim().min(1),
    price: z.string().regex(/^\d+$/),
    quantity: positiveInteger,
});

type Line = z.infer<typeof line>;
type Selection = Pick<Food, "id" | "user_id" | "name" | "name_fa" | "price">;
type StorageAccess = () => Pick<Storage, "getItem" | "setItem" | "removeItem">;

export type Basket = {
    ready: boolean;
    items: Line[];
    restore: () => void;
    add: (food: Selection) => void;
    increment: (id: number) => void;
    decrement: (id: number) => void;
    remove: (id: number) => void;
    clear: () => void;
};

export function basketTotals(items: readonly Line[]) {
    let count = 0;
    let total = 0;
    for (const item of items) {
        count += item.quantity;
        total += Number(item.price) * item.quantity;
    }
    return { count, total };
}

export function createBasket(venueId: number, storage: StorageAccess = () => window.sessionStorage) {
    const key = `menulita:basket:v1:${venueId}`;
    const valid = z.array(line).refine((items) => {
        const { count, total } = basketTotals(items);
        return (
            items.every((item) => item.user_id === venueId) &&
            new Set(items.map((item) => item.id)).size === items.length &&
            Number.isSafeInteger(count) &&
            Number.isSafeInteger(total)
        );
    });

    return createStore<Basket>((set, get) => {
        function save(items: Line[]) {
            const result = valid.safeParse(items);
            if (!get().ready || !result.success) return;
            set({ items: result.data });
            try {
                if (result.data.length) storage().setItem(key, JSON.stringify(result.data));
                else storage().removeItem(key);
            } catch {
                // Storage may be disabled or full. Keep the current menu usable in memory.
            }
        }

        function adjust(id: number, delta: 1 | -1) {
            save(
                get()
                    .items.map((item) => (item.id === id ? { ...item, quantity: item.quantity + delta } : item))
                    .filter((item) => item.quantity > 0)
            );
        }

        return {
            ready: false,
            items: [],
            restore() {
                if (get().ready) return;
                let items: Line[] = [];
                try {
                    const result = valid.safeParse(JSON.parse(storage().getItem(key) ?? "[]"));
                    if (result.success) items = result.data;
                } catch {
                    // Invalid JSON or unavailable session storage starts an empty basket.
                }
                set({ items, ready: true });
            },
            add(food) {
                const { items } = get();
                const current = items.find((item) => item.id === food.id);
                const next = { ...food, quantity: (current?.quantity ?? 0) + 1 };
                save(current ? items.map((item) => (item === current ? next : item)) : [...items, next]);
            },
            increment: (id) => adjust(id, 1),
            decrement: (id) => adjust(id, -1),
            remove: (id) => save(get().items.filter((item) => item.id !== id)),
            clear: () => save([]),
        };
    });
}
