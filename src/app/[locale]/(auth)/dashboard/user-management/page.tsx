import { getTranslations } from "next-intl/server";
import UserManagementComponent from "@/components/Dashboard/UserManagement";

export async function generateMetadata() {
    const t = await getTranslations("UserManagement");
    return { title: t("user_management") };
}

export default function UserManagement() {
    return <UserManagementComponent />;
}
