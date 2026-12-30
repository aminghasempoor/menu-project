import { originalPhotoUrl } from "@/lib/server/foodPhoto";

type Context = { params: Promise<{ owner: string; file: string }> };

// Next's remote image fetch stops after 7s, including the transfer of the body.
export async function GET(request: Request, { params }: Context) {
    const { owner, file } = await params;
    const url = originalPhotoUrl(owner, file);
    if (!url) return new Response(null, { status: 404 });

    const timeout = AbortSignal.timeout(60_000);
    try {
        const photo = await fetch(url, {
            cache: "no-store",
            redirect: "error",
            signal: AbortSignal.any([request.signal, timeout]),
            headers: { "Accept-Encoding": "identity" },
        });
        const type = photo.headers.get("content-type")?.split(";")[0].trim();
        const heic = /\.heic$/i.test(file);
        const allowed = heic ? ["image/heic", "image/jpeg"] : ["image/jpeg", "image/png", "image/webp"];
        const size = Number(photo.headers.get("content-length"));
        if (
            photo.status !== 200 ||
            !type ||
            !allowed.includes(type) ||
            photo.headers.has("content-encoding") ||
            !Number.isSafeInteger(size) ||
            size <= 0 ||
            size > 10 * 1024 * 1024
        ) {
            await photo.body?.cancel();
            return new Response(null, { status: photo.status === 404 ? 404 : 502 });
        }

        const bytes = await photo.arrayBuffer();
        if (bytes.byteLength !== size) return new Response(null, { status: 502 });
        // Some uploads kept the HEIC filename and MIME type after conversion to JPEG.
        if (heic) {
            const data = new Uint8Array(bytes);
            if (data[0] !== 0xff || data[1] !== 0xd8 || data[2] !== 0xff) {
                return new Response(null, { status: 415 });
            }
        }
        return new Response(bytes, {
            headers: {
                "Content-Type": heic ? "image/jpeg" : type,
                "Cache-Control": "public, max-age=3600",
                "X-Content-Type-Options": "nosniff",
                "Content-Security-Policy": "default-src 'none'; sandbox",
            },
        });
    } catch {
        return new Response(null, { status: timeout.aborted ? 504 : 502 });
    }
}
