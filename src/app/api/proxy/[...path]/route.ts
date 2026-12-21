import { NextRequest, NextResponse } from "next/server";
import { API, COOKIE } from "@/lib/server/session";

// Forwards dashboard calls to Laravel, adding the Bearer token from the httpOnly cookie.
async function handler(req: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
    const { path } = await params;
    if (path.some((s) => s === "." || s === "..")) return NextResponse.json({}, { status: 400 });

    const headers = new Headers();
    for (const h of ["content-type", "accept", "accept-language"]) {
        const v = req.headers.get(h);
        if (v) headers.set(h, v);
    }
    const token = req.cookies.get(COOKIE)?.value;
    if (token) headers.set("authorization", `Bearer ${token}`);

    const hasBody = req.method !== "GET" && req.method !== "HEAD";
    let up: Response;
    try {
        up = await fetch(`${API}/${path.join("/")}${req.nextUrl.search}`, {
            method: req.method,
            headers,
            body: hasBody ? req.body : undefined,
            duplex: "half",
            cache: "no-store",
        } as RequestInit);
        console.log("Up", up);
    } catch {
        return NextResponse.json({}, { status: 502 }); // Laravel unreachable
    }

    const res = new NextResponse(up.body, {
        status: up.status,
        headers: { "content-type": up.headers.get("content-type") ?? "application/json" },
    });
    if (up.status === 401) res.cookies.delete(COOKIE); // expired/invalid token
    return res;
}

export { handler as GET, handler as POST, handler as PUT, handler as PATCH, handler as DELETE };
