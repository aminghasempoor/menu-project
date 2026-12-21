import { test, expect } from "@playwright/test";

// keep tests hermetic: map tiles and other third-party requests can hang the "load" event
test.beforeEach(async ({ page }) => {
    await page.route(
        (url) => url.hostname !== "localhost",
        (route) => route.abort()
    );
});

test("home shows the venue loaded on the server", async ({ page }) => {
    await page.goto("/fa");
    await expect(page.getByText("02112345678")).toBeVisible();
    await expect(page.getByRole("link", { name: "منو کافه" })).toBeVisible();
});

test("cafe menu renders categories and items", async ({ page }) => {
    await page.goto("/fa/caffe-menu");
    await expect(page.getByRole("heading", { name: "قهوه" })).toBeVisible();
    await expect(page.getByText("اسپرسو تست")).toBeVisible();
});

test("dashboard redirects to login without a session", async ({ page }) => {
    await page.goto("/fa/dashboard");
    await expect(page).toHaveURL(/\/fa\/login$/);
});

test("bad password stays on login", async ({ page }) => {
    await page.goto("/fa/login");
    await page.locator("input:not([type=password]):not([type=checkbox])").fill("demo");
    await page.locator("input[type=password]").fill("wrongpass");
    const [res] = await Promise.all([
        page.waitForResponse((r) => r.url().includes("/api/auth/login")),
        page.getByRole("button", { name: "ورود" }).click(),
    ]);
    expect(res.status()).toBe(422);
    await expect(page).toHaveURL(/\/fa\/login$/);
});

test("login sets an httpOnly cookie and opens the dashboard", async ({ page, context }) => {
    await page.goto("/fa/login");
    await page.locator("input:not([type=password]):not([type=checkbox])").fill("demo");
    await page.locator("input[type=password]").fill("goodpass");
    await page.getByRole("button", { name: "ورود" }).click();
    await expect(page).toHaveURL(/\/fa\/dashboard/);

    const [cookie] = (await context.cookies()).filter((c) => c.name === "_token");
    expect(cookie.httpOnly).toBe(true);
    expect(await page.evaluate(() => document.cookie)).not.toContain("_token");
});

test("basket controls stay separate from details and survive a menu and language change", async ({ page }) => {
    await page.goto("/en/caffe-menu");
    const add = page.getByRole("button", { name: "Add اسپرسو تست to basket" });
    await expect(add).toBeEnabled();
    await add.press("Enter");
    const increase = page.getByRole("button", { name: "Increase quantity of اسپرسو تست" });
    await expect(increase).toBeFocused();
    await increase.press("Space");
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(page.getByRole("status").filter({ hasText: "in basket: 2" })).toHaveCount(1);

    await page.reload();
    await page.getByRole("button", { name: "Decrease quantity of اسپرسو تست" }).click();
    await page.goto("/fa/restaurant-menu");
    await page.getByRole("button", { name: "حذف اسپرسو تست از سبد خرید" }).press("Enter");
    await expect(page.getByRole("button", { name: "افزودن اسپرسو تست به سبد خرید" })).toBeFocused();
    await page.getByText("اسپرسو تست", { exact: true }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
});
