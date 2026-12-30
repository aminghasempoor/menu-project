import React from "react";
import WithoutAuthMiddleware from "@/core/middlewares/WithoutAuthMiddleware";
export const metadata = {
    title: "ورود",
};
export default async function LoginLayout({ children }: { children: React.ReactNode }) {
    return <WithoutAuthMiddleware>{children}</WithoutAuthMiddleware>;
}
