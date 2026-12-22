import { expect, test } from "@playwright/test";
import { menuPhotoSrc } from "../src/lib/server/foodPhoto";
import { GET } from "../src/app/api/food-photo/[owner]/[file]/route";

const url = "http://37.152.179.23:8000/storage/food/2/dish-1.webp";

test("only known public food photos use the local optimizer source", async () => {
    expect(menuPhotoSrc(url)).toBe("/api/food-photo/2/dish-1.webp");
    for (const other of ["", url + "?v=1", url.replace(".webp", ".svg"), url.replace("food", "icons")]) {
        expect(menuPhotoSrc(other)).toBe(other);
    }
    const params = Promise.resolve({ owner: "2", file: "../dish.webp" });
    expect((await GET(new Request("http://localhost/"), { params })).status).toBe(404);
});

test("photo response can finish after the remote optimizer's seven-second cutoff", async () => {
    const original = globalThis.fetch;
    try {
        globalThis.fetch = async (input, options) => {
            expect(input).toBe(url);
            expect(options?.redirect).toBe("error");
            expect(new Headers(options?.headers).has("cookie")).toBe(false);
            const body = new ReadableStream({
                async start(controller) {
                    await new Promise((resolve) => setTimeout(resolve, 7500));
                    options?.signal?.throwIfAborted();
                    controller.enqueue(new Uint8Array([1, 2, 3]));
                    controller.close();
                },
            });
            return new Response(body, { headers: { "Content-Type": "image/webp", "Content-Length": "3" } });
        };
        const params = Promise.resolve({ owner: "2", file: "dish-1.webp" });
        const response = await GET(new Request("http://localhost/", { headers: { cookie: "test=1" } }), { params });
        expect(response.status).toBe(200);
        expect((await response.arrayBuffer()).byteLength).toBe(3);
    } finally {
        globalThis.fetch = original;
    }
});

test("HEIC uploads only pass through as JPEG when the JPEG signature is present", async () => {
    const original = globalThis.fetch;
    try {
        for (const file of ["dish-1.HEIC", "dish-1.heic"]) {
            expect(menuPhotoSrc(url.replace("dish-1.webp", file))).toBe(`/api/food-photo/2/${file}`);
            const params = Promise.resolve({ owner: "2", file });
            const request = new Request("http://localhost/");
            const respond = (bytes: number[], type: string) => new Response(new Uint8Array(bytes), {
                headers: { "Content-Type": type, "Content-Length": String(bytes.length) },
            });
            for (const type of ["image/heic", "image/jpeg"]) {
                const jpeg = [0xff, 0xd8, 0xff, 0xe0];
                globalThis.fetch = async () => respond(jpeg, type);
                const result = await GET(request, { params });
                expect(result.status).toBe(200);
                expect(result.headers.get("content-type")).toBe("image/jpeg");
                expect(Array.from(new Uint8Array(await result.arrayBuffer()))).toEqual(jpeg);

                globalThis.fetch = async () => respond([0, 0, 0, 24, 102, 116, 121, 112], type);
                expect((await GET(request, { params })).status).toBe(415);
            }
            globalThis.fetch = async () => respond([0xff, 0xd8, 0xff], "text/html");
            expect((await GET(request, { params })).status).toBe(502);
        }
    } finally {
        globalThis.fetch = original;
    }
});
