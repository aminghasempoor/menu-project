import { getTranslations } from "next-intl/server";
import SettingsComponent from "@/components/Dashboard/settings";

export async function generateMetadata() {
    const t = await getTranslations("Settings");
    return { title: t("title") };
}

export default function Settings() {
    return <SettingsComponent />;
}
