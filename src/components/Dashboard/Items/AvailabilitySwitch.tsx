import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { LoaderCircle } from "lucide-react";
import { isAxiosError } from "axios";
import type { KeyedMutator } from "swr";
import { Switch } from "@/components/ui/switch";
import type { Food } from "@/lib/hooks/useFoods";
import useRequest from "@/lib/hooks/useRequest";
import { GET_FOODS } from "@/lib/utils/apiRoutes";

type Props = {
    food: Food;
    mutateFoods: KeyedMutator<Food[]>;
};

export function AvailabilitySwitch({ food, mutateFoods }: Props) {
    const t = useTranslations("Items");
    const locale = useLocale();
    const request = useRequest({ auth: true, notification: false });
    const [pending, setPending] = useState(false);
    const [error, setError] = useState("");
    const available = food.is_available !== false;
    const title = locale === "en" ? food.name?.trim() || food.name_fa : food.name_fa;

    async function update(checked: boolean) {
        if (pending) return;
        setPending(true);
        setError("");
        try {
            await request(`${GET_FOODS}/${food.id}/availability`, "post", {
                data: { is_available: checked },
            });
            await mutateFoods(
                (foods) => foods?.map((item) => (item.id === food.id ? { ...item, is_available: checked } : item)),
                { revalidate: false }
            );
        } catch (cause) {
            const message = isAxiosError(cause) ? cause.response?.data?.errors?.is_available?.[0] : undefined;
            setError(typeof message === "string" ? message : t("availabilityError"));
        } finally {
            setPending(false);
        }
    }

    return (
        <div className="flex w-20 shrink-0 flex-col items-center gap-1 pe-2 sm:w-28 sm:pe-4">
            <label className="flex min-h-11 cursor-pointer flex-col items-center justify-center gap-1.5">
                <Switch
                    checked={available}
                    disabled={pending}
                    aria-label={t("availability", { title })}
                    aria-busy={pending}
                    onCheckedChange={update}
                    className="data-[state=checked]:bg-emerald-600 data-[state=unchecked]:bg-muted-foreground"
                />
                <span
                    className={`flex items-center gap-1 text-xs font-semibold ${available ? "text-emerald-700 dark:text-emerald-400" : "text-muted-foreground"}`}
                >
                    {pending && <LoaderCircle aria-hidden className="size-3 motion-safe:animate-spin" />}
                    {t(available ? "available" : "soldOut")}
                </span>
            </label>
            {error && (
                <span role="alert" className="text-center text-xs text-destructive">
                    {error}
                </span>
            )}
        </div>
    );
}
