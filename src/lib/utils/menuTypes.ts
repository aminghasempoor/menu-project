export type Food = {
    id: number;
    name: string | null;
    name_fa: string;
    price: string;
    ingredients: string;
    description: string;
    is_recommended: boolean;
    is_available: boolean;
    category_id: number;
    category_name_fa: string | null;
    user_id: number;
    username: string | null;
    image: string;
    views: number;
};

export type MenuCategory = {
    id: number;
    name: string | null;
    name_fa: string;
    foods: Food[];
};
