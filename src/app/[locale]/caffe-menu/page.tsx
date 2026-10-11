import { MenuPage } from "@/components/MenuPage";
import { getMenu } from "@/lib/server/venue";

export default async function CaffeHome() {
    return <MenuPage menu={await getMenu(1)} />;
}
