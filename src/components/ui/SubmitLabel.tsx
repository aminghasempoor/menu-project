import { LoaderCircle } from "lucide-react";

type SubmitLabelProps = {
    pending: boolean;
    label: string;
    pendingLabel: string;
};

export function SubmitLabel({ pending, label, pendingLabel }: SubmitLabelProps) {
    return (
        <span role="status" aria-atomic="true" className="inline-flex items-center justify-center gap-2 align-middle">
            {pending && <LoaderCircle aria-hidden className="size-4 shrink-0 motion-safe:animate-spin" />}
            <span key={String(pending)} className="motion-safe:animate-in motion-safe:fade-in motion-safe:duration-150">
                {pending ? pendingLabel : label}
            </span>
        </span>
    );
}
