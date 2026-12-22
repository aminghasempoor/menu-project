"use client";
import * as React from "react";
import { MotionConfig } from "framer-motion";
import { ThemeProvider as NextThemesProvider, ThemeProviderProps } from "next-themes";
import PageStatus from "./PageStatus";

type Props = ThemeProviderProps & {
    children: React.ReactNode;
};
export function ThemeProvider({ children, ...props }: Props) {
    const [mounted, setMounted] = React.useState(false);
    React.useEffect(() => {
        setMounted(true);
    }, []);

    if (!mounted) return <PageStatus />;

    return (
        <NextThemesProvider {...props}>
            <MotionConfig reducedMotion="user">{children}</MotionConfig>
        </NextThemesProvider>
    );
}
