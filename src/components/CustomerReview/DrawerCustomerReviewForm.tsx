import { SubmitLabel } from "@/components/ui/SubmitLabel";
import ReviewFields from "./ReviewFields";
import { Form } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import React from "react";
import { DialogCustomerReviewProps } from "@/components/CustomerReview/DialogCustomerReview";
import { useTranslations } from "next-intl";
import { useCustomerReview } from "@/lib/utils/useCustomerReview";

const DrawerCustomerReviewForm = ({ form, onSubmit }: DialogCustomerReviewProps) => {
    const t = useTranslations("CustomerReview");
    const closeDrawer = useCustomerReview((state) => state.closeDrawer);
    return (
        <Form {...form}>
            <form
                aria-busy={form.formState.isSubmitting}
                onSubmit={form.handleSubmit(onSubmit)}
                className="mt-5 space-y-6"
            >
                <ReviewFields />
                <div className="flex items-center gap-3 border-t pt-5">
                    <Button
                        type="button"
                        variant="outline"
                        onClick={closeDrawer}
                        className="h-12 rounded-full px-6 font-semibold motion-reduce:transition-none"
                    >
                        {t("close")}
                    </Button>
                    <Button
                        type="submit"
                        disabled={form.formState.isSubmitting}
                        className="h-12 flex-1 rounded-full text-base font-bold motion-reduce:transition-none"
                    >
                        <SubmitLabel
                            pending={form.formState.isSubmitting}
                            label={t("submit")}
                            pendingLabel={t("submitting")}
                        />
                    </Button>
                </div>
            </form>
        </Form>
    );
};
export default DrawerCustomerReviewForm;
