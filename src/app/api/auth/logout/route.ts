import { NextRequest, NextResponse } from "next/server";
import { API, COOKIE } from "@/lib/server/session";

export async function POST(req: NextRequest) {
    const token = req.cookies.get(COOKIE)?.value;
    if (token) {
        await fetch(`${API}/auth/logout`, {
            method: "POST",
            headers: { authorization: `Bearer ${token}`, accept: "application/json" },
            cache: "no-store",
        }).catch(() => {}); // cookie is cleared either way
    }
    const res = NextResponse.json({ data: {} });
    res.cookies.delete(COOKIE);
    return res;
}
