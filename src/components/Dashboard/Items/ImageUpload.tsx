import Image from "next/image";
import { ImagePlus } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { itemImageTypes } from "@/lib/utils/schemas";
import { useFormField } from "@/components/ui/form";

interface ImageUploadProps {
    value: string | File | null | undefined;
    onChange: (file: File) => void;
    inputRef: (input: HTMLInputElement | null) => void;
}

export default function ImageUpload({ value, onChange, inputRef }: ImageUploadProps) {
    const t = useTranslations("Items");
    const { error, formItemId, formMessageId } = useFormField();
    const [preview, setPreview] = useState<string | null>(null);
    const [failed, setFailed] = useState<string | null>(null);

    useEffect(() => {
        if (!(value instanceof File)) {
            setPreview(null);
            return;
        }
        const url = URL.createObjectURL(value);
        setPreview(url);
        return () => URL.revokeObjectURL(url);
    }, [value]);

    const src = typeof value === "string" ? value : preview;
    return (
        <label className="relative flex min-h-36 cursor-pointer flex-col items-center justify-center gap-2 overflow-hidden rounded-xl bg-muted p-3 text-center focus-within:ring-2 focus-within:ring-ring">
            <input
                ref={inputRef}
                id={formItemId}
                type="file"
                accept={itemImageTypes.join(",")}
                className="sr-only"
                aria-invalid={!!error}
                aria-describedby={error ? formMessageId : undefined}
                onChange={(event) => {
                    const file = event.target.files?.[0];
                    if (file) onChange(file);
                    event.target.value = "";
                }}
            />
            {src && src !== failed ? (
                <Image src={src} alt="" fill unoptimized className="object-cover" onError={() => setFailed(src)} />
            ) : (
                <span className="text-sm text-muted-foreground" role="status">
                    {src ? t("photoUnavailable") : t("choosePhoto")}
                </span>
            )}
            <span className="relative mt-auto inline-flex min-h-11 items-center gap-2 rounded-full bg-card px-4 text-sm font-semibold text-card-foreground shadow-sm">
                <ImagePlus aria-hidden className="size-4 shrink-0" />
                {value ? t("replacePhoto") : t("upload_image")}
            </span>
        </label>
    );
}
