"use client";
import { useState } from "react";
import Image from "next/image";
import backGround from "/public/random.jpg";
import { motion, useReducedMotion } from "framer-motion";
import { Link } from "@/i18n/routing";
import { useTranslations } from "next-intl";
import { useVenue } from "@/components/VenueProvider";
import { useTheme } from "next-themes";
import { ArrowRight, Mail, Phone } from "lucide-react";

const menuLink =
    "flex min-h-14 items-center justify-between gap-5 rounded-full px-6 text-lg font-bold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white motion-safe:transition-colors";

const contactLink =
    "inline-flex min-h-11 max-w-full items-center gap-2 rounded-sm px-2 hover:text-[#efbf80] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 motion-safe:transition-colors";

const FirstPageContent = () => {
    const t = useTranslations("FirstPage");
    const user = useVenue();
    const reduce = useReducedMotion();
    const { resolvedTheme } = useTheme();
    const [failedLogo, setFailedLogo] = useState<string>();
    if (!user) return null;
    const logo = resolvedTheme === "dark" ? user.icon_dark || user.icon : user.icon || user.icon_dark;

    const email = user.email?.trim();
    const phone = user.telephone?.trim();

    return (
        <div className="relative isolate min-h-svh overflow-hidden bg-[#171311] text-[#fff6e6]">
            <motion.div
                className="absolute inset-0 -z-20"
                initial={reduce ? false : { scale: 1.08 }}
                animate={{ scale: 1 }}
                transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1] }}
            >
                <Image
                    src={backGround}
                    alt=""
                    placeholder="blur"
                    priority
                    fill
                    sizes="100vw"
                    className="object-cover"
                />
            </motion.div>
            <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#171311] via-black/50 to-black/30" />
            <div className="page-gutter flex min-h-svh flex-col items-center justify-end gap-8 pb-8 pt-16 text-center">
                <motion.div
                    initial={reduce ? false : { opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.55, ease: "easeOut" }}
                    className="flex max-w-full flex-col items-center gap-4 mb-36"
                >
                    {logo && logo !== failedLogo ? (
                        <Image
                            src={logo}
                            alt={user.name_fa}
                            width={528}
                            height={296}
                            unoptimized
                            onError={() => setFailedLogo(logo)}
                            className="object-contain"
                        />
                    ) : (
                        <h1 className="venue-title [overflow-wrap:anywhere]">{user.name_fa}</h1>
                    )}
                </motion.div>

                <motion.div
                    className="flex w-full max-w-sm flex-col justify-center gap-3 sm:max-w-xl sm:flex-row"
                    initial={reduce ? false : { opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.15, duration: 0.45, ease: "easeOut" }}
                >
                    <Link
                        href="/caffe-menu"
                        prefetch={false}
                        className={`${menuLink} bg-[#fff6e6] text-[#171311] hover:bg-[#efbf80]`}
                    >
                        {t("caffe")}
                        <ArrowRight aria-hidden size={20} className="rtl:rotate-180" />
                    </Link>
                    {user.has_restaurant && (
                        <Link
                            href="/restaurant-menu"
                            prefetch={false}
                            className={`${menuLink} border border-white/60 bg-black/30 hover:bg-black/60`}
                        >
                            {t("restaurant")}
                            <ArrowRight aria-hidden size={20} className="rtl:rotate-180" />
                        </Link>
                    )}
                </motion.div>

                {(email || phone) && (
                    <motion.address
                        className="flex w-full flex-wrap justify-center gap-x-6 border-t border-white/20 pt-3 text-sm not-italic text-white/90"
                        initial={reduce ? false : { opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3, duration: 0.4, ease: "easeOut" }}
                    >
                        {email && (
                            <a className={contactLink} href={`mailto:${email}`}>
                                <Mail aria-hidden size={16} className="shrink-0 text-[#efbf80]" />
                                <span className="sr-only">{t("contact")} </span>
                                <bdi dir="ltr" className="[overflow-wrap:anywhere]">
                                    {email}
                                </bdi>
                            </a>
                        )}
                        {phone && (
                            <a className={contactLink} href={`tel:${phone.replace(/[\s()-]/g, "")}`}>
                                <Phone aria-hidden size={16} className="shrink-0 text-[#efbf80]" />
                                <span className="sr-only">{t("number")} </span>
                                <bdi dir="ltr" className="[overflow-wrap:anywhere]">
                                    {phone}
                                </bdi>
                            </a>
                        )}
                    </motion.address>
                )}
            </div>
        </div>
    );
};
export default FirstPageContent;
