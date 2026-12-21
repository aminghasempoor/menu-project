"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useLocale, useTranslations } from "next-intl";
import type { Food, MenuCategory } from "@/lib/utils/menuTypes";

function DishHero({ food }: { food: Food }) {
    const locale = useLocale();
    const t = useTranslations("Banner");
    const frame = useRef<HTMLDivElement>(null);
    const reduce = useReducedMotion();
    const [failed, setFailed] = useState(false);
    const { scrollYProgress } = useScroll({ target: frame, offset: ["start start", "end start"] });
    const y = useTransform(scrollYProgress, [0, 1], ["0%", "8%"]);
    const title = locale === "en" ? food.name?.trim() || food.name_fa : food.name_fa;

    return (
        <div
            ref={frame}
            className="relative isolate flex min-h-[clamp(16rem,44svh,32rem)] items-end overflow-hidden bg-[#171311] text-[#fff6e6]"
        >
            {!failed && (
                <motion.div className="absolute -inset-y-[10%] inset-x-0 -z-20" style={{ y: reduce ? 0 : y }}>
                    <Image
                        src={food.image.trim()}
                        alt=""
                        fill
                        priority
                        sizes="100vw"
                        className="object-cover"
                        onError={() => setFailed(true)}
                    />
                </motion.div>
            )}
            <div className="page-gutter relative w-full py-8 md:py-12">
                <div
                    aria-hidden
                    className="absolute inset-x-0 -top-20 bottom-0 -z-10 bg-[linear-gradient(to_bottom,transparent,rgba(0,0,0,0.68)_7rem,rgba(0,0,0,0.9))]"
                />
                <p className="mb-2 text-sm font-semibold text-[#ffdaa6] drop-shadow-md md:text-base">{t("title")}</p>
                <h1 className="venue-title max-w-3xl text-[clamp(2.5rem,6vw,5rem)]">
                    <bdi>{title}</bdi>
                </h1>
            </div>
        </div>
    );
}

export function Banner({ menu }: { menu: MenuCategory[] }) {
    const t = useTranslations("Banner");
    const photos = menu
        .flatMap((category) => category.foods)
        .filter(
            (food) =>
                /\.(jpe?g|png|webp)(?:[?#]|$)/i.test(food.image?.trim()) ||
                /^\/api\/food-photo\/\d+\/[\w-]+\.heic$/i.test(food.image?.trim())
        );
    const featured = photos.find((food) => food.is_recommended) ?? photos[0];

    return featured ? (
        <DishHero key={featured.image} food={featured} />
    ) : (
        <p className="page-gutter py-8 text-center text-xl lg:text-3xl">{t("title")}</p>
    );
}
