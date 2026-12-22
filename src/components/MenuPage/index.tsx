"use client";
import { useEffect } from "react";
import type { MenuCategory } from "@/lib/utils/menuTypes";
import { BasketProvider } from "@/components/BasketProvider";
import { Banner } from "@/components/Banner";
import { BannerCarousel } from "@/components/Banner/BannerCarousel";
import { useLocale } from "next-intl";
import { Main } from "@/components/Main";
import dynamic from "next/dynamic";
import CustomerReview from "@/components/CustomerReview";
import { ScrollToTopButton } from "@/core/ScrollToTopButton";
import { useVenue } from "@/components/VenueProvider";
import { motion, useReducedMotion, type MotionProps } from "framer-motion";
import MenuState from "./MenuState";
import { BasketBar } from "./BasketBar";

const ContactMapSection = dynamic(() => import("@/core/SimpleMap"), {
    ssr: false,
    loading: () => <div aria-hidden className="h-72" />,
});

const reveal: MotionProps = {
    initial: { opacity: 0, y: 16 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: "0px 0px 64px 0px" },
    transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
};

export function MenuPage({ menu }: { menu: MenuCategory[] | null }) {
    const user = useVenue();
    const locale = useLocale();
    const entrance = useReducedMotion() ? {} : reveal;

    useEffect(() => {
        const url = new URL(window.location.href);
        if (url.searchParams.get("retryMenu") !== "1") return;
        url.searchParams.delete("retryMenu");
        window.history.replaceState(window.history.state, "", url.href);
    }, []);

    if (menu === null || !user) {
        return <MenuState kind="error" />;
    }

    if (menu.length === 0) {
        return <MenuState kind="empty" />;
    }

    const categories = menu.map(({ id, name, name_fa }) => ({
        id: `category-${id}`,
        title: locale === "en" ? name?.trim() || name_fa : name_fa,
    }));

    return (
        <BasketProvider key={user.id} venueId={user.id}>
            <motion.div {...entrance}>
                <Banner menu={menu} />
            </motion.div>

            <BannerCarousel categories={categories} />

            {menu.map((item, index) => (
                <section key={item.id} id={categories[index].id} className="scroll-mt-24">
                    <motion.div {...entrance}>
                        <Main
                            title={categories[index].title}
                            recommendedItems={item.foods}
                            foodItem={item.foods}
                            isLast={index === menu.length - 1}
                        />
                    </motion.div>
                </section>
            ))}

            <BasketBar />

            <motion.div {...entrance}>
                <div className="page-gutter flex flex-col gap-3 py-6 sm:flex-row sm:items-center">
                    <div className="sm:flex-1">
                        <CustomerReview />
                    </div>
                    <div className="sm:shrink-0">
                        <ScrollToTopButton />
                    </div>
                </div>
                <ContactMapSection />
            </motion.div>
        </BasketProvider>
    );
}
