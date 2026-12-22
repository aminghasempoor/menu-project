const origin = "http://37.152.179.23:8000/storage/food/";
const photoPath = /^\d+\/[a-zA-Z0-9_-]+\.(?:jpe?g|png|webp|heic)$/i;

export function menuPhotoSrc(src: string) {
    if (!src?.startsWith(origin)) return src;
    const path = src.slice(origin.length);
    return photoPath.test(path) ? `/api/food-photo/${path}` : src;
}

export function originalPhotoUrl(owner: string, file: string) {
    const path = `${owner}/${file}`;
    return photoPath.test(path) ? origin + path : null;
}
