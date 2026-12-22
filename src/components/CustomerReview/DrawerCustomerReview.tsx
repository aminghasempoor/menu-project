import { UseFormReturn } from "react-hook-form";
import { CustomerReviewSchemaForm } from "./index";
import { Drawer, DrawerContent, DrawerDescription, DrawerTitle, DrawerTrigger } from "@/components/ui/drawer";
import React from "react";
import { useTranslations } from "next-intl";
import { useCustomerReview } from "@/lib/utils/useCustomerReview";
import { Button } from "@/components/ui/button";
import { Star } from "lucide-react";
import DrawerCustomerReviewForm from "@/components/CustomerReview/DrawerCustomerReviewForm";

export type DrawerCustomerReviewProps = {
    form: UseFormReturn<CustomerReviewSchemaForm>;
    onSubmit: (values: CustomerReviewSchemaForm) => void;
};
const DrawerCustomerReview = ({ form, onSubmit }: DrawerCustomerReviewProps) => {
    const t = useTranslations("CustomerReview");
    const isOpenDrawer = useCustomerReview((state) => state.isOpenDrawer);
    const openDrawer = useCustomerReview((state) => state.openDrawer);
    const closeDrawer = useCustomerReview((state) => state.closeDrawer);

    const handleOpenChange = (open: boolean) => {
        if (open) {
            openDrawer();
        } else {
            closeDrawer();
        }
    };

    return (
        <Drawer shouldScaleBackground={false} open={isOpenDrawer} onOpenChange={handleOpenChange}>
            <DrawerTrigger asChild>
                <Button
                    type="button"
                    className="h-12 w-full rounded-full text-base font-bold focus-visible:ring-2 focus-visible:ring-offset-2 motion-reduce:transition-none"
                >
                    <Star aria-hidden />
                    {t("add_review")}
                </Button>
            </DrawerTrigger>
            <DrawerContent className="mx-auto max-h-[92dvh] w-full max-w-lg overflow-y-auto overscroll-contain after:!hidden rounded-t-3xl bg-card px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] text-start text-card-foreground [&>*]:shrink-0">
                <DrawerTitle className="mt-5 text-2xl font-bold leading-snug">{t("add_review")}</DrawerTitle>
                <DrawerDescription className="sr-only">{t("choose_rating")}</DrawerDescription>
                <DrawerCustomerReviewForm form={form} onSubmit={onSubmit} />
            </DrawerContent>
        </Drawer>
    );
};
export default DrawerCustomerReview;
