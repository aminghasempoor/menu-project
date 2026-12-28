"use client";
import { Navbar } from "@/components/Navbar";
import PoweredBy from "@/components/PoweredBy";
import ErrorComponent from "@/components/FirstPage/Error";
import { VenueProvider } from "@/components/VenueProvider";
import { usePublicMenu, usePublicVenue } from "@/lib/hooks/usePublicMenu";
import LoadingSection from "./LoadingSection";
import type { MenuCategory } from "@/lib/utils/menuTypes";
import { BasketProvider } from "@/components/BasketProvider";
import { Banner } from "@/components/Banner";
import { BannerCarousel } from "@/components/Banner/BannerCarousel";
import { useLocale } from "next-intl";
import { Main } from "@/components/Main";
import dynamic from "next/dynamic";
import CustomerReview from "@/components/CustomerReview";
import { ScrollToTopButton } from "@/core/ScrollToTopButton";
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

export function MenuPage({ menuType }: { menuType: 1 | 2 }) {
    const { data: venue, error: venueError } = usePublicVenue();
    const { data: menu, error, mutate, isValidating } = usePublicMenu(menuType);

    if (!venue) return venueError ? <ErrorComponent /> : <LoadingSection />;

    return (
        <VenueProvider venue={venue}>
            <Navbar />
            {menu?.length ? (
                <MenuContent menu={menu} venueId={venue.id} />
            ) : isValidating || (!menu && !error) ? (
                <LoadingSection />
            ) : (
                <MenuState kind={error ? "error" : "empty"} retry={() => void mutate()} />
            )}
            <PoweredBy />
        </VenueProvider>
    );
}

function MenuContent({ menu, venueId }: { menu: MenuCategory[]; venueId: number }) {
    const locale = useLocale();
    const entrance = useReducedMotion() ? {} : reveal;

    const categories = menu.map(({ id, name, name_fa }) => ({
        id: `category-${id}`,
        title: locale === "en" ? name?.trim() || name_fa : name_fa,
    }));

    return (
        <BasketProvider key={venueId} venueId={venueId}>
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

            <BasketBar menu={menu} />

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
