"use client";

import Image, { type ImageProps } from "next/image";
import { useState } from "react";

type MenuPhotoProps = Pick<ImageProps, "priority" | "sizes" | "onError"> & {
    src: string;
    backdrop?: boolean;
    zoom?: boolean;
};

export default function MenuPhoto({ src, backdrop, zoom, ...props }: MenuPhotoProps) {
    const [loaded, setLoaded] = useState<string>();
    const ready = loaded === src;

    return (
        <span aria-hidden className={backdrop ? "absolute inset-0 -z-20" : "absolute inset-0"}>
            {!ready && (
                <span
                    className={
                        backdrop
                            ? "absolute inset-0 bg-white/10 motion-safe:animate-pulse"
                            : "absolute inset-0 bg-primary/10 motion-safe:animate-pulse"
                    }
                />
            )}
            <span
                className={
                    ready
                        ? "absolute inset-0 motion-safe:animate-in motion-safe:fade-in motion-safe:[animation-duration:300ms]"
                        : "absolute inset-0 opacity-0"
                }
            >
                <Image
                    {...props}
                    key={src}
                    src={src}
                    alt=""
                    fill
                    onLoad={() => setLoaded(src)}
                    className={
                        zoom
                            ? "object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-out [@media(hover:hover)]:motion-safe:group-hover:scale-105"
                            : "object-cover"
                    }
                />
            </span>
        </span>
    );
}
