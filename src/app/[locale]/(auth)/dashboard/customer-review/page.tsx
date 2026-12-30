import { getTranslations } from "next-intl/server";
import CustomerReviewComponent from "@/components/Dashboard/CustomerReview";

export async function generateMetadata() {
    const t = await getTranslations("Overview");
    return { title: t("reviews") };
}

export default function CustomerReview() {
    return <CustomerReviewComponent />;
}
