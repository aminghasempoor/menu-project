import { test, expect } from "@playwright/test";
import { Categories, Notifications } from "../messages/en.json";

test.use({ reducedMotion: "reduce", viewport: { width: 320, height: 568 } });

test("category edits stay in the selected menu and survive a failed save", async ({ page }) => {
    await page.route((url) => url.hostname !== "localhost", (route) => route.abort());
    const login = await page.request.post("/api/auth/login", {
        data: { username: "demo", password: "goodpass" },
    });
    expect(login.ok()).toBeTruthy();

    const category = { id: 7, name: "Hot drinks", name_fa: "نوشیدنی گرم", menu_type: "1" };
    let details = 0;
    const writes: unknown[] = [];
    await page.route("**/api/proxy/categories**", async (route) => {
        const request = route.request();
        const url = new URL(request.url());
        if (url.pathname === "/api/proxy/categories" && request.method() === "GET") {
            return route.fulfill({ json: { data: url.searchParams.get("menu_type") === "1" ? [category] : [] } });
        }
        if (url.pathname !== "/api/proxy/categories/7") return route.abort();
        if (request.method() === "GET") {
            const data = ++details === 1 ? { ...category, menu_type: "2" } : category;
            return route.fulfill({ json: { data } });
        }
        if (request.method() !== "POST") return route.abort();
        writes.push(request.postDataJSON());
        if (writes.length === 1) {
            return route.fulfill({ status: 422, json: { errors: { name_fa: ["Already used"] } } });
        }
        Object.assign(category, request.postDataJSON());
        return route.fulfill({ json: { message: "Saved" } });
    });

    await page.goto("/en/dashboard/categories");
    const row = page.locator("#category-row-7");
    const dialog = page.getByRole("dialog");
    await row.click();
    await expect(dialog.getByRole("alert")).toHaveText(Categories.detailError);
    await expect(dialog.getByRole("textbox")).toHaveCount(0);
    await dialog.getByRole("button", { name: Categories.retry }).click();

    const persian = dialog.getByLabel(Categories.persianName);
    const english = dialog.getByLabel(Categories.englishName);
    const save = dialog.getByRole("button", { name: Categories.save });
    await expect(english).toHaveValue("Hot drinks");
    await persian.fill("   ");
    await save.click();
    await expect(persian).toBeFocused();
    expect(writes).toHaveLength(0);

    await persian.fill("چای");
    await save.click();
    await expect(dialog.getByRole("alert")).toHaveText("Already used");
    await expect(persian).toBeFocused();
    await expect(persian).toHaveValue("چای");
    await expect(english).toHaveValue("Hot drinks");
    await persian.fill("چای سبز");
    await save.click();
    await expect(dialog).toBeHidden();
    await expect(row).toContainText("چای سبز");
    await expect(row).toBeFocused();
    expect(writes).toEqual(["چای", "چای سبز"].map((name_fa) => ({ name_fa, name: "Hot drinks", menu_type: "1" })));
    const toast = page.locator('li[data-state="open"]').filter({ hasText: Notifications.success });
    await expect(toast).toHaveCSS("animation-name", "none");
});
