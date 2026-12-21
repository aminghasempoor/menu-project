import { MenuPage } from "@/components/MenuPage";
import { getMenu } from "@/lib/server/venue";

export default async function RestaurantHome({ searchParams }: { searchParams: Promise<{ retryMenu?: string }> }) {
    const retry = (await searchParams).retryMenu === "1";
    return <MenuPage menu={await getMenu(2, retry)} />;
}
