import { test, expect } from "@playwright/test";
import en from "../messages/en.json";
import fa from "../messages/fa.json";

for (const locale of ["en", "fa"] as const) {
    test.describe(`Guest reviews in ${locale}`, () => {
        test.use({ reducedMotion: "reduce", viewport: { width: 320, height: 568 } });

        test("retry, local filters and keyboard reset preserve the venue summary", async ({ page }) => {
            const { DashboardReviews: reviews, Overview: overview } = locale === "fa" ? fa : en;
            await page.route((url) => url.hostname !== "localhost", (route) => route.abort());
            const login = await page.request.post("/api/auth/login", {
                data: { username: "demo", password: "goodpass" },
            });
            expect(login.ok()).toBeTruthy();

            const requests: (string | null)[] = [];
            await page.route("**/api/proxy/ratings**", (route) => {
                requests.push(new URL(route.request().url()).searchParams.get("username"));
                if (requests.length === 1) return route.fulfill({ status: 503, json: {} });
                const data = [
                    { id: 1, customer_name: "Sara", description: "قهوه", stars: 5 },
                    { id: 2, customer_name: " ", description: "Coffee", stars: 4 },
                    { id: 3, customer_name: "Sam", description: null, stars: 0 },
                ];
                return route.fulfill({ json: { data } });
            });

            await page.goto(`/${locale}/dashboard/customer-review`);
            const panel = page.getByRole("region", { name: overview.reviews });
            await expect(panel.getByRole("alert")).toHaveText(reviews.loadError);
            await panel.getByRole("button", { name: overview.retry }).click();
            const rows = panel.getByRole("listitem");
            const search = panel.getByRole("searchbox", { name: reviews.search });
            const rating = panel.getByRole("combobox", { name: reviews.rating });
            const reset = panel.getByRole("button", { name: reviews.reset });
            const average = panel.getByText((4.5).toLocaleString(locale), { exact: false });
            await expect(rows).toHaveCount(3);
            await expect(average).toBeVisible();
            await expect(panel.getByText(overview.guest, { exact: true })).toBeVisible();
            await expect(reset).toBeDisabled();

            await search.fill("  SARA ");
            await expect(rows).toHaveCount(1);
            await expect(rows).toContainText("قهوه");
            await search.fill("قهوه");
            await rating.click();
            const options = page.getByRole("option");
            await expect(options).toHaveCount(6);
            await options.nth(1).click();
            await expect(rating.locator("svg.fill-current")).toHaveCount(5);
            await expect(panel.getByRole("status")).toHaveText(
                locale === "fa" ? "نمایش ۱ از ۳ نظر" : "Showing 1 of 3"
            );
            await rating.press("Enter");
            await expect(options.nth(1)).toBeFocused();
            await page.keyboard.press("ArrowDown");
            await expect(options.nth(2)).toBeFocused();
            await page.keyboard.press("Enter");
            await expect(rating).toBeFocused();
            await expect(rating.locator("svg.fill-current")).toHaveCount(4);
            await expect(rows).toHaveCount(0);
            await expect(panel.getByRole("status")).toHaveText(reviews.noMatches);
            await expect(average).toBeVisible();

            await rating.press("Tab");
            await expect(reset).toBeFocused();
            await reset.press("Enter");
            await expect(search).toBeFocused();
            await expect(search).toHaveValue("");
            await expect(rating).toHaveText(reviews.allRatings);
            await expect(rows).toHaveCount(3);
            await expect(reset).toBeDisabled();
            expect(requests).toEqual(["demo", "demo"]);
        });
    });
}
