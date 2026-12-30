"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { RefreshCw } from "lucide-react";
import { useTranslations } from "next-intl";
import backGround from "/public/random.jpg";

export default function ErrorComponent() {
    const t = useTranslations("FirstPage");
    const reduce = useReducedMotion();

    return (
        <div className="page-gutter relative isolate flex min-h-svh items-center justify-center bg-[#171311] py-12 text-center text-[#fff6e6]">
            <Image src={backGround} alt="" fill priority sizes="100vw" className="object-cover -z-20" />
            <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#171311] via-black/75 to-black/60" />
            <motion.div
                className="max-w-lg"
                initial={reduce ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: reduce ? 0 : 0.3, ease: "easeOut" }}
            >
                <div role="alert">
                    <h1 className="section-title">{t("venue_error")}</h1>
                    <p className="mt-3 text-base leading-7 text-white/90">{t("venue_hint")}</p>
                </div>
                <button
                    type="button"
                    onClick={() => window.location.reload()}
                    className="mt-7 inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#fff6e6] px-6 font-bold text-[#171311] hover:bg-[#efbf80] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white motion-safe:transition-colors"
                >
                    <RefreshCw aria-hidden size={18} />
                    {t("retry")}
                </button>
            </motion.div>
        </div>
    );
}
