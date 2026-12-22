import type { NextRequest, NextResponse } from "next/server";

export const COOKIE = "_token";
export const API = process.env.NEXT_PUBLIC_API_URL!;

export const setSession = (res: NextResponse, req: NextRequest, token: string) =>
    res.cookies.set(COOKIE, token, {
        httpOnly: true,
        secure: (req.headers.get("x-forwarded-proto") ?? req.nextUrl.protocol.replace(":", "")) === "https",
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 7,
    });
