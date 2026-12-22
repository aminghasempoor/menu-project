import { test, expect } from "@playwright/test";
import en from "../messages/en.json";
import fa from "../messages/fa.json";

for (const locale of ["en", "fa"] as const) {
    test(`Manager deletion protects admins and restores focus in ${locale}`, async ({ page }) => {
        const t = (locale === "fa" ? fa : en).UserManagement;
        const admin = { id: 1, username: "demo", role: "admin" };
        const manager = { id: 37, username: "cafe-roya", role: "manager" };
        const requests: string[] = [];
        let reads = 0;
        let deleted = false;

        await page.route((url) => url.hostname !== "localhost", (route) => route.abort());
        await page.route("**/api/proxy/users**", (route) => {
            const request = route.request();
            const path = new URL(request.url()).pathname;
            if (request.method() === "GET" && path === "/api/proxy/users") {
                reads++;
                return route.fulfill({ json: { data: deleted ? [admin] : [admin, manager] } });
            }
            requests.push(`${request.method()} ${path}`);
            if (requests.length === 1) return route.fulfill({ status: 503, json: {} });
            deleted = true;
            return route.fulfill({ status: 204 });
        });
        const login = await page.request.post("/api/auth/login", {
            data: { username: "demo", password: "goodpass" },
        });
        expect(login.ok()).toBeTruthy();
        await page.goto(`/${locale}/dashboard/user-management`);

        const row = (name: string) => page.getByRole("group", { name, exact: true });
        const trigger = row(manager.username).getByRole("button", { name: t.delete });
        const dialog = page.getByRole("dialog", { name: t.delete });
        const confirm = dialog.getByRole("button", { name: t.delete, exact: true });
        await expect(row(admin.username)).toBeVisible();
        await expect(row(admin.username).getByRole("button", { name: t.delete })).toHaveCount(0);

        await trigger.click();
        await expect(dialog).toContainText(manager.username);
        await expect(dialog.getByRole("button", { name: t.cancel })).toBeFocused();
        await page.keyboard.press("Escape");
        await expect(trigger).toBeFocused();
        expect(requests).toHaveLength(0);

        await trigger.click();
        await confirm.click();
        await expect(dialog.getByRole("alert")).toHaveText(t.deleteError);
        expect(reads).toBe(1);
        await confirm.click();
        await expect(dialog).toHaveCount(0);
        await expect(row(manager.username)).toHaveCount(0);
        await expect(row(admin.username)).toBeVisible();
        await expect(page.locator("#users-title")).toBeFocused();
        expect(reads).toBe(2);
        expect(requests).toEqual(["DELETE /api/proxy/users/37", "DELETE /api/proxy/users/37"]);
    });
}
