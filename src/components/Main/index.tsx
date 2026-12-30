import { useLocale } from "next-intl";
import { CardItems } from "@/components/Main/CardItems";
import { Food } from "@/lib/utils/menuTypes";
import { motion, useReducedMotion } from "framer-motion";

const itemVariants = {
    hidden: { opacity: 0, y: 12 },
    visible: (i: number) => ({
        opacity: 1,
        y: 0,
        transition: {
            duration: 0.32,
            ease: "easeOut" as const,
            delay: Math.min(i, 2) * 0.04,
        },
    }),
};

export function Main({
    title,
    recommendedItems,
    foodItem,
    isLast,
}: {
    title: string;
    recommendedItems: Food[];
    foodItem: Food[];
    isLast: boolean;
}) {
    const locale = useLocale();
    const reduce = useReducedMotion();
    const entrance = reduce
        ? { initial: false as const, animate: "visible" }
        : {
              initial: "hidden",
              whileInView: "visible",
              viewport: { once: true, margin: "0px 0px 80px 0px" },
          };
    return (
        <div className={`page-gutter ${isLast ? "mb-20" : "mb-10"}`}>
            <h1 className="section-title mb-5 border-b border-border pb-3 text-start">{title}</h1>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch">
                {recommendedItems.length > 0 &&
                    recommendedItems
                        .filter((item) => item.is_recommended)
                        .map((item, index) => (
                            <motion.div
                                key={`recommended-${item.id}`}
                                className={index === 0 ? "min-w-0 sm:col-span-2" : "min-w-0"}
                                custom={index}
                                {...entrance}
                                variants={itemVariants}
                            >
                                <CardItems
                                    food={item}
                                    recommended
                                    ingredients={item.ingredients}
                                    title={locale === "en" ? item.name?.trim() || item.name_fa : item.name_fa}
                                    description={item.description}
                                    price={item.price}
                                    picture={item.image}
                                />
                            </motion.div>
                        ))}
                {foodItem
                    .filter((item) => !item.is_recommended)
                    .map((item, index) => (
                        <motion.div
                            key={`food-${item.id}`}
                            className="min-w-0"
                            custom={index}
                            {...entrance}
                            variants={itemVariants}
                        >
                            <CardItems
                                food={item}
                                ingredients={item.ingredients}
                                picture={item.image}
                                title={locale === "en" ? item.name?.trim() || item.name_fa : item.name_fa}
                                description={item.description}
                                price={item.price}
                            />
                        </motion.div>
                    ))}
            </div>
        </div>
    );
}
