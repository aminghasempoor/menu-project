import { useEffect, useState, type ReactElement } from "react";
import { useLocale } from "next-intl";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

export function SidebarHint({ label, compact, children }: { label: string; compact: boolean; children: ReactElement }) {
    const rtl = useLocale() === "fa";
    const [open, setOpen] = useState(false);

    useEffect(() => {
        if (!compact) setOpen(false);
    }, [compact]);

    return (
        <Tooltip open={compact && open} onOpenChange={(next) => setOpen(compact && next)} delayDuration={250}>
            <TooltipTrigger
                asChild
                onFocus={(event) => {
                    event.preventDefault();
                    const target = event.currentTarget;
                    if (!compact || !target.matches(":focus-visible")) return;
                    // Radix dismisses on scroll. Let the browser reveal an off-screen link first.
                    requestAnimationFrame(() => {
                        if (document.activeElement === target) setOpen(true);
                    });
                }}
            >
                {children}
            </TooltipTrigger>
            {compact && (
                <TooltipContent
                    side={rtl ? "left" : "right"}
                    sideOffset={16}
                    className="rounded-xl px-3 py-2 text-sm shadow-lg data-[state=closed]:!animate-none motion-reduce:!animate-none rtl:font-pinar"
                >
                    {label}
                </TooltipContent>
            )}
        </Tooltip>
    );
}
