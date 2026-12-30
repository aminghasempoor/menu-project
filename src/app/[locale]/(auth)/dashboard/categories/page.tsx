import { getTranslations } from "next-intl/server";
import { CategoryComponent } from "@/components/Dashboard/Categories";

export async function generateMetadata() {
    const t = await getTranslations("Categories");
    return { title: t("title") };
}

export default function Dashboard() {
    return <CategoryComponent />;
}
