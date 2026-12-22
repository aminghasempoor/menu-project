import { test, expect } from "@playwright/test";
import en from "../messages/en.json";
import fa from "../messages/fa.json";

for (const locale of ["en", "fa"] as const) {
    test(`Settings password retry and reset in ${locale}`, async ({ page }) => {
        const t = (locale === "fa" ? fa : en).Settings;
        await page.route((url) => url.hostname !== "localhost", (route) => route.abort());
        const login = await page.request.post("/api/auth/login", {
            data: { username: "demo", password: "goodpass" },
        });
        expect(login.ok()).toBeTruthy();

        await page.goto(`/${locale}/dashboard/settings`);
        const form = page.getByRole("form", { name: t.changePassword });
        const current = form.locator("#current_password");
        const next = form.locator("#new_password");
        const confirm = form.locator("#confirm_password");
        const submit = form.getByRole("button", { name: t.submit, exact: true });
        const requests: { path: string; fields: string[] }[] = [];
        page.on("request", (request) => {
            if (request.method() === "POST" && request.url().includes("/api/proxy/profile/")) {
                requests.push({
                    path: new URL(request.url()).pathname,
                    fields: Object.keys(request.postDataJSON()).sort(),
                });
            }
        });

        await current.fill("short");
        await next.fill("nextpass");
        await confirm.fill("nextpass");
        await submit.click();
        await expect(current).toBeFocused();
        await expect(form.getByRole("alert")).toHaveText(t.password_min_length);
        expect(requests).toHaveLength(0);

        await current.fill("wrongpwd");
        await submit.click();
        await expect(form.getByRole("alert")).toHaveText("Current password is incorrect.");
        await expect(current).toBeFocused();
        await expect(next).toHaveValue("nextpass");
        await expect(confirm).toHaveValue("nextpass");

        await current.fill("goodpass");
        await form.locator('[aria-controls="new_password"]').click();
        await expect(next).toHaveAttribute("type", "text");
        await submit.click();
        await expect(form.getByRole("status")).toHaveText(t.password_changed_successfully);
        await expect(form.getByRole("alert")).toHaveCount(0);
        await expect(page.locator('li[role="status"]')).toHaveCount(0);
        for (const field of [current, next, confirm]) {
            await expect(field).toHaveValue("");
            await expect(field).toHaveAttribute("type", "password");
        }
        const expected = {
            path: "/api/proxy/profile/change_password",
            fields: ["current_password", "new_password"],
        };
        expect(requests).toEqual([expected, expected]);
    });
}
