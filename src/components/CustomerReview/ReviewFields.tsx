import { useTranslations } from "next-intl";
import { useFormContext } from "react-hook-form";
import { Star } from "lucide-react";
import { FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import type { CustomerReviewSchemaForm } from "./index";

export default function ReviewFields() {
    const t = useTranslations("CustomerReview");
    const { control } = useFormContext<CustomerReviewSchemaForm>();

    return (
        <div className="space-y-5">
            <FormField
                control={control}
                name="stars"
                render={({ field }) => (
                    <FormItem>
                        <FormControl>
                            <fieldset>
                                <legend className="font-semibold">{t("rating")}</legend>
                                <div className="mt-2 flex">
                                    {[1, 2, 3, 4, 5].map((score) => (
                                        <label
                                            key={score}
                                            className="relative grid size-11 cursor-pointer place-items-center"
                                        >
                                            <input
                                                type="radio"
                                                className="peer sr-only"
                                                name={field.name}
                                                value={score}
                                                checked={field.value === score}
                                                ref={score === 1 ? field.ref : undefined}
                                                onBlur={field.onBlur}
                                                onChange={() => field.onChange(score)}
                                                aria-label={t("score", { score })}
                                            />
                                            <span className="rounded-full p-2 motion-safe:transition-transform motion-safe:duration-150 motion-safe:peer-checked:scale-110 peer-focus-visible:ring-2 peer-focus-visible:ring-ring">
                                                <Star
                                                    aria-hidden
                                                    className={
                                                        score <= field.value
                                                            ? "size-6 fill-current text-primary"
                                                            : "size-6 text-muted-foreground"
                                                    }
                                                />
                                            </span>
                                        </label>
                                    ))}
                                </div>
                            </fieldset>
                        </FormControl>
                        <FormMessage role="alert" />
                    </FormItem>
                )}
            />
            <FormField
                control={control}
                name="description"
                render={({ field }) => (
                    <FormItem>
                        <FormLabel>{t("optional_comment")}</FormLabel>
                        <FormControl>
                            <Textarea {...field} maxLength={255} className="min-h-28 rounded-2xl bg-background p-4" />
                        </FormControl>
                        <FormDescription className="text-end tabular-nums">
                            <bdi dir="ltr">{field.value.length} / 255</bdi>
                        </FormDescription>
                        <FormMessage role="alert" />
                    </FormItem>
                )}
            />
        </div>
    );
}
