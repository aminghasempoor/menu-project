// Minimal fake of the Laravel API so smoke tests are deterministic.
const TOKEN = "TEST_TOKEN";
const venue = {
    id: 1,
    username: "demo",
    icon: "",
    icon_dark: "",
    name_fa: "دمو",
    email: "demo@example.com",
    telephone: "02112345678",
    has_restaurant: true,
    lat: "35.7",
    lng: "51.4",
    address: "تهران، خیابان تست",
};
const menu = [
    {
        id: 1,
        name_fa: "قهوه",
        foods: [
            {
                id: 1,
                user_id: venue.id,
                name: null,
                name_fa: "اسپرسو تست",
                price: "50000",
                ingredients: "قهوه",
                description: "توضیح",
                is_recommended: false,
                image: "",
                views: 0,
            },
        ],
    },
];

import http from "node:http";

http.createServer((req, res) => {
    res.setHeader("Access-Control-Allow-Origin", "http://localhost:3111");
    res.setHeader("Access-Control-Allow-Headers", "authorization, content-type");
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE");
    if (req.method === "OPTIONS") return res.writeHead(204).end();
    let body = "";
    req.on("data", (c) => (body += c));
    req.on("end", () => {
        const send = (status, data) => {
            res.statusCode = status;
            res.setHeader("content-type", "application/json");
            res.end(JSON.stringify(data));
        };
        const path = req.url.split("?")[0];
        if (path.endsWith("/home/menu_types")) return send(200, { data: venue });
        if (path.endsWith("/home/menu_items")) return send(200, { data: menu });
        if (path.endsWith("/auth/login")) {
            const { password } = JSON.parse(body || "{}");
            return password === "goodpass" ? send(200, { data: { token: TOKEN } }) : send(422, { message: "bad" });
        }
        if (path.endsWith("/auth/logout")) return send(200, {});
        if (req.headers.authorization !== `Bearer ${TOKEN}`) return send(401, {});
        if (path.endsWith("/profile/info")) {
            return send(200, { data: { username: "demo", email: null, phone_number: null, role: "admin" } });
        }
        if (path === "/api/profile/change_password" && req.method === "POST") {
            const { current_password } = JSON.parse(body || "{}");
            return current_password === "goodpass"
                ? send(200, {})
                : send(422, { message: "Current password is incorrect." });
        }
        send(200, { data: [] });
    });
}).listen(4010);
