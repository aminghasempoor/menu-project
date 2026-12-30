import { test, expect } from "@playwright/test";

// keep tests hermetic: map tiles and other third-party requests can hang the "load" event
test.beforeEach(async ({ page }) => {
    await page.route(
        (url) => url.hostname !== "localhost",
        (route) => route.abort()
    );
});

test("home loads the venue directly in the browser", async ({ page }) => {
    const venue = page.waitForResponse("http://localhost:4010/api/home/menu_types?username=localhost");
    await page.goto("/fa");
    expect((await (await venue).json()).data.username).toBe("demo");
    await expect(page.getByText("02112345678")).toBeVisible();
    await expect(page.getByRole("link", { name: "منو کافه" })).toBeVisible();
});

for (const [path, type] of [["caffe-menu", 1], ["restaurant-menu", 2]] as const) {
    test(`${path} loads menu items directly in the browser`, async ({ page }) => {
        const items = page.waitForResponse(`http://localhost:4010/api/home/menu_items?username=localhost&menu_type=${type}`);
        await page.goto(`/fa/${path}`);
        expect((await (await items).json()).data[0].foods[0].id).toBe(1);
        await expect(page.getByRole("heading", { name: "قهوه" })).toBeVisible();
        await expect(page.getByText("اسپرسو تست")).toBeVisible();
    });
}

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

test("login calls Laravel directly and opens the dashboard", async ({ page }) => {
    await page.goto("/fa/login");
    await page.locator("input:not([type=password]):not([type=checkbox])").fill("demo");
    await page.locator("input[type=password]").fill("goodpass");
    await page.getByRole("button", { name: "ورود" }).click();
    await expect(page).toHaveURL(/\/fa\/dashboard/);

    expect(await page.evaluate(() => sessionStorage.getItem("_token"))).toBe("TEST_TOKEN");
    const profile = page.waitForRequest("http://localhost:4010/api/profile/info");
    await page.reload();
    expect((await profile).headers().authorization).toBe("Bearer TEST_TOKEN");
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

for (const width of [320, 1440]) {
    test(`food details and card share the same quantity at ${width}px`, async ({ page }) => {
        await page.setViewportSize({ width, height: width === 320 ? 568 : 900 });
        await page.goto("/en/caffe-menu");
        const add = page.getByRole("button", { name: "Add اسپرسو تست to basket" });
        await add.click();
        await page.getByText("اسپرسو تست", { exact: true }).click();
        const details = page.getByRole("dialog");
        await details.getByRole("button", { name: "Increase quantity of اسپرسو تست" }).click();
        await expect(details.getByRole("status")).toContainText("in basket: 2");
        await page.keyboard.press("Escape");
        await expect(details).toHaveCount(0);
        await expect(page.getByRole("status").filter({ hasText: "in basket: 2" })).toHaveCount(1);

        await page.getByText("اسپرسو تست", { exact: true }).click();
        await details.getByRole("button", { name: "Decrease quantity of اسپرسو تست" }).click();
        await details.getByRole("button", { name: "Remove اسپرسو تست from basket" }).click();
        await expect(details.getByRole("button", { name: "Add اسپرسو تست to basket" })).toBeFocused();
        await page.keyboard.press("Escape");
        await expect(details).toHaveCount(0);
        await expect(add).toBeEnabled();
    });
}

test("basket bar shows the saved total and restores focus on close", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 568 });
    await page.goto("/en/caffe-menu");
    const bar = page.getByRole("button", { name: /View basket/ });
    const add = page.getByRole("button", { name: "Add اسپرسو تست to basket" });
    await expect(add).toBeEnabled();
    await expect(bar).toHaveCount(0);
    await add.click();
    await page.getByRole("button", { name: "Increase quantity of اسپرسو تست" }).click();
    await expect(bar).toContainText("2 items");
    await expect(bar).toContainText("100,000");
    await bar.press("Enter");
    const dialog = page.getByRole("dialog", { name: "Your basket" });
    await expect(dialog.getByRole("listitem")).toContainText("اسپرسو تست");
    await expect(dialog.getByRole("status")).toContainText("in basket: 2");
    await expect(dialog.getByRole("listitem")).toContainText("100,000");
    await expect(dialog).toHaveAttribute("data-vaul-drawer", "");
    await page.keyboard.press("Escape");
    await expect(bar).toBeFocused();

    // The drawer and dialog both use aria-haspopup="dialog". Wait for React to swap triggers.
    const drawerTrigger = await bar.elementHandle();
    await page.setViewportSize({ width: 1440, height: 900 });
    await drawerTrigger.waitForElementState("hidden");
    await expect(page.locator("button[aria-haspopup=dialog]").filter({ hasText: /View basket/ })).toBeVisible();
    await bar.press("Enter");
    await expect(dialog).toBeVisible();
    await expect(dialog).not.toHaveAttribute("data-vaul-drawer", "");
    await expect(dialog.getByRole("listitem")).toContainText("100,000");
    await page.keyboard.press("Escape");
    await expect(bar).toBeFocused();
    await page.getByRole("button", { name: "Decrease quantity of اسپرسو تست" }).click();
    await page.getByRole("button", { name: "Remove اسپرسو تست from basket" }).click();
    await expect(bar).toHaveCount(0);
});

for (const width of [320, 1440]) {
    test(`basket edits update the waiter summary and menu at ${width}px`, async ({ page }) => {
        await page.setViewportSize({ width, height: width === 320 ? 568 : 900 });
        await page.goto("/en/caffe-menu");
        const bar = page.getByRole("button", { name: /View basket/ });
        const dialog = page.getByRole("dialog", { name: "Your basket" });
        await page.getByRole("button", { name: "Add اسپرسو تست to basket" }).click();
        await bar.press("Enter");
        await expect(dialog.getByRole("button", { name: "Edit", exact: true })).toHaveCount(0);
        await dialog.getByRole("button", { name: "Increase quantity of اسپرسو تست" }).click();
        await expect(dialog.getByRole("listitem")).toContainText("100,000");
        await expect(dialog.getByRole("status")).toContainText("in basket: 2");
        await page.keyboard.press("Escape");
        await expect(bar).toBeFocused();
        await expect(bar).toContainText("2 items");
        await page.reload();
        await bar.press("Enter");
        await dialog.getByRole("button", { name: "Decrease quantity of اسپرسو تست" }).click();
        await dialog.getByRole("button", { name: "Remove اسپرسو تست from basket" }).click();
        await expect(dialog).toHaveCount(0);
        await expect(bar).toHaveCount(0);
        await expect(page.locator('nav button[aria-current="location"]')).toBeFocused();
        await expect(page.getByRole("button", { name: "Add اسپرسو تست to basket" })).toBeEnabled();
    });

    test(`clear basket removes every item at ${width}px`, async ({ page }) => {
        await page.setViewportSize({ width, height: width === 320 ? 568 : 900 });
        await page.goto("/en/caffe-menu");
        const add = page.getByRole("button", { name: "Add اسپرسو تست to basket" });
        const bar = page.getByRole("button", { name: /View basket/ });
        const dialog = page.getByRole("dialog", { name: "Your basket" });
        await add.click();
        await page.getByRole("button", { name: "Increase quantity of اسپرسو تست" }).click();
        await bar.press("Enter");
        await expect(dialog.getByRole("status")).toContainText("in basket: 2");
        await dialog.getByRole("button", { name: "Clear basket" }).click();
        await expect(dialog).toHaveCount(0);
        await expect(bar).toHaveCount(0);
        await expect(page.locator('nav button[aria-current="location"]')).toBeFocused();
        await expect(add).toBeEnabled();
        await expect(page.evaluate(() => Object.keys(sessionStorage).filter((k) => k.startsWith("menulita:basket:")))).resolves.toEqual([]);
    });
}
