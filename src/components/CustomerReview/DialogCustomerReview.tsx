import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Star } from "lucide-react";
import React from "react";
import { useTranslations } from "next-intl";
import { UseFormReturn } from "react-hook-form";
import { CustomerReviewSchemaForm } from "./index";
import DialogCustomerReviewForm from "./DialogCustomerReviewForm";
import { useCustomerReview } from "@/lib/utils/useCustomerReview";

export type DialogCustomerReviewProps = {
    form: UseFormReturn<CustomerReviewSchemaForm>;
    onSubmit: (values: CustomerReviewSchemaForm) => void;
};
const DialogCustomerReview = ({ form, onSubmit }: DialogCustomerReviewProps) => {
    const t = useTranslations("CustomerReview");
    const isOpenDialog = useCustomerReview((state) => state.isOpenDialog);
    const openDialog = useCustomerReview((state) => state.openDialog);
    const closeDialog = useCustomerReview((state) => state.closeDialog);

    const handleOpenChange = (open: boolean) => {
        if (open) {
            openDialog();
        } else {
            closeDialog();
        }
    };

    return (
        <Dialog open={isOpenDialog} onOpenChange={handleOpenChange}>
            <DialogTrigger asChild>
                <Button
                    type="button"
                    className="h-12 w-full rounded-full text-base font-bold focus-visible:ring-2 focus-visible:ring-offset-2 motion-reduce:transition-none"
                >
                    <Star aria-hidden />
                    {t("add_review")}
                </Button>
            </DialogTrigger>
            <DialogContent className="max-h-[90dvh] max-w-lg gap-6 overflow-y-auto overscroll-contain bg-card p-8 text-start text-card-foreground shadow-xl sm:rounded-3xl">
                <DialogTitle className="text-2xl font-bold leading-snug">{t("add_review")}</DialogTitle>
                <DialogDescription className="sr-only">{t("choose_rating")}</DialogDescription>
                <DialogCustomerReviewForm form={form} onSubmit={onSubmit} />
            </DialogContent>
        </Dialog>
    );
};
export default DialogCustomerReview;
