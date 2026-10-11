import { NextRequest, NextResponse } from "next/server";
import { API, setSession } from "@/lib/server/session";

// Browser never sees the Laravel token: it is stored in an httpOnly cookie.
export async function POST(req: NextRequest) {
    let up: Response;
    try {
        up = await fetch(`${API}/auth/login`, {
            method: "POST",
            headers: { "content-type": "application/json", accept: "application/json" },
            body: await req.text(),
            cache: "no-store",
        });
    } catch {
        return NextResponse.json({}, { status: 502 }); // Laravel unreachable
    }
    const body = await up.json().catch(() => null);
    const token = body?.data?.token;
    if (!up.ok || !token) return NextResponse.json(body ?? {}, { status: up.ok ? 502 : up.status });

    const res = NextResponse.json({ data: {} });
    setSession(res, req, token);
    return res;
}
