import createMiddleware from "next-intl/middleware";
import { NextRequest, NextResponse } from "next/server";
import { routing } from "./i18n/routing";

const intl = createMiddleware({
    ...routing,
    localeDetection: false,
});

export default function middleware(req: NextRequest) {
    // cheap gate: no session cookie, no dashboard (the API still validates the token itself)
    const m = req.nextUrl.pathname.match(/^\/(fa|en)\/dashboard(\/|$)/);
    if (m && !req.cookies.has("_token")) {
        return NextResponse.redirect(new URL(`/${m[1]}/login`, req.url));
    }
    return intl(req);
}

export const config = {
    matcher: [
        // بررسی همه‌ی مسیرها به جز:
        "/((?!api|_next|favicon.ico|telescope|.*\\..*).*)",
    ],
};
