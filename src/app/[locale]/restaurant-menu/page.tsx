import { MenuPage } from "@/components/MenuPage";
import { getMenu } from "@/lib/server/venue";

export default async function RestaurantHome() {
    return <MenuPage menu={await getMenu(2)} />;
}
