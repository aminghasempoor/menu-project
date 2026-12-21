import Image from "next/image";
import { useState } from "react";
import { useTranslations } from "next-intl";

export function CardContentComponent({
    title,
    description,
    price,
    picture,
}: {
    picture: string;
    title: string;
    description: string;
    price: string;
}) {
    const t = useTranslations("Items");
    const [failedPicture, setFailedPicture] = useState<string | null>(null);

    return (
        <span className="group flex h-full flex-col overflow-hidden rounded-3xl border border-border bg-card text-start text-card-foreground">
            {picture && picture !== failedPicture && (
                <span className="relative block aspect-[16/10] w-full overflow-hidden bg-muted">
                    <Image
                        src={picture}
                        alt=""
                        fill
                        sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 90vw"
                        onError={() => setFailedPicture(picture)}
                        className="object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-out [@media(hover:hover)]:motion-safe:group-hover:scale-105"
                    />
                </span>
            )}
            <span className="flex flex-1 flex-col gap-2 p-5 [overflow-wrap:anywhere]">
                <bdi className="line-clamp-2 text-2xl font-bold leading-snug">{title}</bdi>
                {description && (
                    <bdi className="line-clamp-2 font-pinar text-sm leading-6 text-muted-foreground">{description}</bdi>
                )}
                <span className="mt-auto flex min-h-14 items-center pe-32 pt-3">
                    <span className="text-lg font-bold tabular-nums text-primary">
                        <bdi>{price}</bdi> <span className="text-sm font-normal">{t("unit")}</span>
                    </span>
                </span>
            </span>
        </span>
    );
}
