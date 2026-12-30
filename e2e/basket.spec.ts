import { expect, test } from "@playwright/test";
import { basketTotals, createBasket } from "../src/lib/utils/basket";

const coffee = { id: 11, user_id: 2, name: "Coffee", name_fa: "قهوه", price: "95" };
const meal = { id: 22, user_id: 2, name: null, name_fa: "پیتزا", price: "295" };

function session() {
    const data = new Map<string, string>();
    const storage = () => ({
        getItem: (key: string) => data.get(key) ?? null,
        setItem: (key: string, value: string) => { data.set(key, value); },
        removeItem: (key: string) => { data.delete(key); },
    });
    function open(venue = 2) {
        const store = createBasket(venue, storage);
        store.getState().restore();
        return store.getState;
    }
    return { data, storage, open };
}

test("both menus share a venue basket through remounts and retain bilingual names", () => {
    const { open, storage, data } = session();
    const cafe = open();
    cafe().add(coffee);
    cafe().add(coffee);
    const restaurant = open();
    restaurant().add(meal);
    restaurant().increment(meal.id);
    restaurant().decrement(coffee.id);

    const refreshed = createBasket(2, storage).getState;
    expect(refreshed().ready).toBe(false);
    refreshed().clear();
    refreshed().restore();
    expect(refreshed().items).toEqual([{ ...coffee, quantity: 1 }, { ...meal, quantity: 2 }]);
    expect(basketTotals(refreshed().items)).toEqual({ count: 3, total: 685 });
    refreshed().decrement(coffee.id);
    refreshed().remove(meal.id);
    expect(data.size).toBe(0);
    expect(open()().items).toEqual([]);
});

test("separate sessions and venues stay isolated, including clear and conflicting IDs", () => {
    const { open } = session();
    open()().add(coffee);
    expect(session().open()().items).toEqual([]);
    const other = open(3);
    other().add(coffee);
    expect(other().items).toEqual([]);
    other().add({ ...coffee, user_id: 3 });
    other().clear();
    expect(open()().items).toEqual([{ ...coffee, quantity: 1 }]);
});

test("bad storage, unsafe totals and duplicate rows cannot corrupt the basket", () => {
    const { open, data } = session();
    open()().add(coffee);
    const key = Array.from(data.keys())[0];
    const row = { ...coffee, quantity: 1 };
    for (const raw of ["{", JSON.stringify([row, row]), JSON.stringify([{ ...row, user_id: 3 }]),
        JSON.stringify([{ ...row, quantity: -1 }]), JSON.stringify([{ ...row, price: "free" }])]) {
        data.set(key, raw);
        expect(open()().items).toEqual([]);
    }
    const basket = open();
    basket().add({ ...coffee, price: String(Number.MAX_SAFE_INTEGER) });
    basket().increment(coffee.id);
    basket().add(meal);
    expect(basketTotals(basket().items)).toEqual({ count: 1, total: Number.MAX_SAFE_INTEGER });
});

test("denied session storage still allows in-memory changes", () => {
    const basket = createBasket(2, () => { throw new Error("storage denied"); }).getState;
    basket().restore();
    basket().add(meal);
    basket().restore();
    expect(basket().items).toEqual([{ ...meal, quantity: 1 }]);
    basket().clear();
    expect(basket().items).toEqual([]);
});
