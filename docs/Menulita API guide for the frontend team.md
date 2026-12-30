# Menulita API guide for the frontend team

Dec 19, 2026 · @amirghasempoor

## Overview

Every endpoint lives under `/api` and returns JSON. Send `Accept: application/json` on every request, so errors come back as JSON instead of an HTML page.

| Item | Value |
| --- | --- |
| Base URL (local Docker) | `http://localhost:8000/api` |
| Base URL (from another container) | `http://laravel/api` (port 80, not 9000) |
| Auth | `Authorization: Bearer <token>` from `POST /auth/login` |
| Token lifetime | 7 days; then log in again |
| Roles | `admin` (manages everything) and `manager` (one restaurant or café) |
| Uploads | `multipart/form-data`; images as jpeg, jpg, png, svg or webp |
| Image URLs | Returned as full URLs (`…/storage/…`), ready for `<img src>` |

**Response shapes.** Every handler returns one of three shapes:

- Data: `{"data": …}` with status 200.
- Success with no data: `{"message": "The operation was successful."}` with status 200.
- Handled error: `{"message": "…"}` with status 422 (for example a wrong password).

**Framework errors** use Laravel’s standard shapes:

| Status | When | Body |
| --- | --- | --- |
| 401 | Missing, invalid or expired token | `{"message": "Unauthenticated."}` |
| 403 | Wrong role, or the item belongs to another restaurant | `{"message": "…"}` |
| 404 | Unknown id or username | `{"message": "…"}` |
| 422 | Validation failed | `{"message": "…", "errors": {"field": ["…"]}}` |

**Language.** Messages come back in the logged-in user’s language (`en` or `fa`, default `fa`). Public endpoints answer in English. Change it with `POST /change_language`.

**Menu types.** Categories and foods carry `menu_type`, which is `1` or `2`; a venue has two separate menus. Most list endpoints take `menu_type` as a query parameter.

**Updates use POST.** Update endpoints are `POST /{resource}/{id}`, not PUT or PATCH, so file uploads work with `multipart/form-data`.

## Changes in this release

No endpoint, field or response shape was added, renamed or removed. The changes below are bug fixes, but some can show the frontend a status code it never got before.

| Area | Before | Now | Frontend action |
| --- | --- | --- | --- |
| Foods and categories of another restaurant | A manager could view, edit and delete them | `403` | Show a “not allowed” message on 403 |
| `category_id` on food create and update | Any category id was accepted | Must belong to the food’s owner (admins creating food: any category); otherwise `422` on `category_id` | Only offer the venue’s own categories |
| Unknown username on `/home/menu_types` and `/ratings` | `500` | `404` | Show a “menu not found” page on 404 |
| SVG image on food update | Rejected with `422` | Accepted, same as create | None |
| Empty optional fields (`name`, `description`, `email`, `phone_number`, `customer_name`) | Empty value gave `422` | Empty value is stored as `null` | None |
| `new_password` on admin password change | Not validated; empty value was accepted | Required, at least 8 characters | Validate the form |
| `language` on `/change_language` | Any value | Must be `en` or `fa` | None |
| Report `food_views` | Wrong numbers, and `500` for a venue without foods | Correct counts for every food; `[]` when there are none | Recheck the chart |
| Creating a user | Failed on a new database (missing `manager` role) | Works | None |
| Deleting a user with ratings | `500` | Works; the user’s ratings, views, images and tokens are deleted too | None |
| Renaming a user or category | Old name stayed on foods and categories (`username`, `category_name_fa`) | Copies update with the rename | None |

## Auth

Log in with a username and password to get a bearer token valid for 7 days.

### POST /auth/login

Public. JSON or form body.

| Field | Rules |
| --- | --- |
| `username` | required, string, must exist |
| `password` | required, string |

```json
{"data": {"message": "The operation was successful.", "token": "12|AbC…"}}
```

- Unknown username: `422` validation error on `username`.
- Wrong password: `422` with `{"message": "Provided credential is invalid."}`.
- The response has no role. Call `GET /profile/info` after login to get the `role` and show the right panel.

### POST /auth/logout

Requires a token. Revokes the current token. Returns the success message.

## Public menu

The customer-facing menu needs no token: a venue is picked by its `username`, usually taken from the page URL.

### GET /home/menu\_types?username={username}

Returns the venue’s details for the menu header. Unknown username: `404`.

```json
{"data": {
  "id": 3, "username": "cafe-roya", "email": null, "name_fa": "کافه رویا",
  "telephone": "021…", "has_restaurant": false,
  "lat": "35.70", "lng": "51.40", "address": "…",
  "icon": "http://…/storage/user/3/….png", "icon_dark": "http://…/storage/user/3/….png"
}}
```

- `has_restaurant` is a flag on the account, `false` by default; its exact meaning is an open question below.
- `icon` and `icon_dark` are `null` until the manager uploads them. Use `icon_dark` in dark mode.
- `lat` and `lng` are strings.

### GET /home/menu\_items?username={username}&menu\_type={1|2}

Returns the venue’s categories for that menu, each with its foods, ordered by category id. Unknown username: `404`.

```json
{"data": [
  {"id": 7, "name": "Hot drinks", "name_fa": "نوشیدنی گرم", "foods": [
    {"id": 21, "name": "Latte", "name_fa": "لاته", "price": "120000",
     "ingredients": "…", "description": null, "is_recommended": true,
     "category_id": 7, "category_name_fa": "نوشیدنی گرم", "user_id": 3,
     "username": "cafe-roya", "menu_type": 1, "image": "http://…/storage/food/3/….jpg"}
  ]}
]}
```

- `price` is a string. Format it on the client.
- Each call records one site visit per visitor IP per 24 hours, which feeds the `site_view` report. Load it once per page view, not on every tab switch.

## Ratings

Customers rate a venue without logging in; anyone can read a venue’s ratings.

### GET /ratings?username={username}

Public. Returns every rating of the venue, in no guaranteed order and with no paging. Unknown username: `404`.

```json
{"data": [
  {"id": 1, "user_id": 3, "username": "cafe-roya", "customer_name": "Sara", "description": "Great coffee", "stars": 5}
]}
```

Ratings carry no date: `created_at` is not returned.

### POST /ratings

Public. JSON or form body. Returns the success message.

| Field | Rules |
| --- | --- |
| `username` | required, string, must exist |
| `customer_name` | optional, string |
| `description` | optional, string, up to 255 characters (database limit) |
| `stars` | required, integer |

The API does not limit the range of `stars`. Keep the picker at 1 to 5, because the average in the ratings report counts whatever is sent.

## Profile and language

Any logged-in user, admin or manager, can use these endpoints on their own account.

### GET /profile/info

```json
{"data": {
  "id": 3, "username": "cafe-roya", "email": null, "phone_number": null,
  "role": "manager", "name_fa": "کافه رویا", "lat": "35.70", "lng": "51.40",
  "address": "…", "telephone": "021…"
}}
```

- `role` is `admin` or `manager`. Use it to choose the panel after login.
- The response has no icons and no language. For the current icons, call `GET /home/menu_types?username=…`.

### POST /profile/change\_password

| Field | Rules |
| --- | --- |
| `current_password` | required, string, at least 8 characters |
| `new_password` | required, string, at least 8 characters |

Wrong current password: `422` with `{"message": "Current password is incorrect."}` (in the user’s language). Existing tokens stay valid after the change.

### POST /profile/change\_icon

`multipart/form-data`. Both files are required in every call, even to change only one.

| Field | Rules |
| --- | --- |
| `icon` | required file: jpeg, jpg, png, svg or webp |
| `icon_dark` | required file: jpeg, jpg, png, svg or webp |

The old icons are deleted. Returns the success message.

### POST /change\_language

| Field | Rules |
| --- | --- |
| `language` | required, `en` or `fa` |

Saves the language on the account. From the next request on, every message comes back in that language.

## Categories

Managers and admins only (others get `403`). A manager sees and changes only their own categories; an admin sees and changes every venue’s.

| Method and path | What it does | Errors |
| --- | --- | --- |
| `GET /categories?menu_type={1\|2}` | List categories of one menu | — |
| `POST /categories` | Create a category for the logged-in user | `422` |
| `GET /categories/{id}` | One category | `403`, `404` |
| `POST /categories/{id}` | Update a category | `403`, `404`, `422` |
| `DELETE /categories/{id}` | Delete a category **and every food in it** | `403`, `404` |

**Body for create and update**

| Field | Rules |
| --- | --- |
| `name` | optional, string (English name) |
| `name_fa` | required, string |
| `menu_type` | required, `1` or `2` |

**List response.** A manager gets `id`, `name`, `name_fa` and `menu_type`. An admin also gets `user_id` and `username`, to show which venue each belongs to.

```json
{"data": [{"id": 7, "name": "Hot drinks", "name_fa": "نوشیدنی گرم", "user_id": 3, "username": "cafe-roya", "menu_type": 1}]}
```

**Single category** returns all six fields, as in the admin list. Create, update and delete return the success message, not the saved category: reload the list afterwards.

Renaming a category updates `category_name_fa` on its foods. Ask the user to confirm before a delete, because the foods and their images go with it.

## Foods

Managers and admins only, with the same ownership rule as categories. Create and update take `multipart/form-data` because of the image.

| Method and path | What it does | Errors |
| --- | --- | --- |
| `GET /foods?menu_type={1\|2}` | List foods of one menu (admin: every venue’s) | — |
| `POST /foods` | Create a food for the logged-in user | `422` |
| `GET /foods/{id}` | One food | `403`, `404` |
| `POST /foods/{id}` | Update a food | `403`, `404`, `422` |
| `DELETE /foods/{id}` | Delete a food and its image | `403`, `404` |
| `GET /foods/recommend/{id}` | Set `is_recommended` to true | `403`, `404` |

**Body for create and update**

| Field | Rules |
| --- | --- |
| `name` | optional, string, up to 255 characters (English name) |
| `name_fa` | required, string, up to 255 characters |
| `price` | required, number |
| `ingredients` | required, string, up to 255 characters (database limit) |
| `description` | optional, string, up to 255 characters (database limit) |
| `is_recommended` | optional, `1` or `0` (in form data, not `true` or `false`) |
| `category_id` | required; a category of the food’s owner (admin creating a food: any category) |
| `image` | create: required file; update: optional file. jpeg, jpg, png, svg or webp |
| `menu_type` | required, `1` or `2` |

**Update replaces every field.** Send the full form each time. A missing `name` or `description` is saved as empty, and a missing `is_recommended` is saved as `false`. Leave `image` out to keep the current one.

**Food object**, returned by the list and by `GET /foods/{id}`:

```json
{"id": 21, "name": "Latte", "name_fa": "لاته", "price": "120000", "ingredients": "…",
 "description": null, "is_recommended": true, "category_id": 7, "category_name_fa": "نوشیدنی گرم",
 "user_id": 3, "username": "cafe-roya", "menu_type": 1, "image": "http://…/storage/food/3/….jpg"}
```

- `price` comes back as a string.
- Create, update, delete and recommend return the success message, not the food.
- `GET /foods/{id}` also records one view per IP per 24 hours for the `food_views` report. Only managers and admins can call it, so those counts are staff views, not customer views.
- There is no “un-recommend” endpoint: to clear the flag, update the food with `is_recommended=0`.

## Users (admin only)

Admins create and manage venue accounts here; every user created through the API gets the `manager` role. Managers get `403` on all of these.

| Method and path | What it does | Errors |
| --- | --- | --- |
| `GET /users` | List every user | — |
| `POST /users` | Create a manager | `422` |
| `GET /users/{id}` | One user with their foods and categories | `404` |
| `POST /users/{id}` | Update a user’s details (not the password) | `404`, `422` |
| `DELETE /users/{id}` | Delete a manager and everything they own | `403` for admin accounts, `404` |
| `POST /users/change_password/{id}` | Set a new password | `404`, `422` |

**Body for create and update**

| Field | Rules |
| --- | --- |
| `username` | required, unique; it becomes the public menu address |
| `name_fa` | required, string |
| `password` | create only: required, at least 8 characters |
| `email` | optional, valid email, unique |
| `phone_number` | optional, unique |
| `lat` | required |
| `lng` | required |
| `address` | required |
| `telephone` | required |

Update replaces every field, like foods: send the whole form. `has_restaurant` cannot be set through the API.

**Change password body:** `new_password`, required, at least 8 characters.

**List item** (`GET /users`):

```json
{"id": 3, "username": "cafe-roya", "email": null, "phone_number": null, "role": "manager",
 "name_fa": "کافه رویا", "lat": "35.70", "lng": "51.40", "address": "…", "telephone": "021…"}
```

`GET /users/{id}` returns the raw account instead: the list fields without `role`, plus `locale`, `has_restaurant`, `icon`, `icon_dark`, and `foods` and `categories` arrays.

**Deleting a user** also deletes their categories, foods, ratings, view history, images and login tokens. It cannot be undone, so ask the admin to confirm.

## Reports

Managers and admins only. Reports always cover the logged-in account, so an admin sees their own (usually empty) numbers, not a venue’s.

### GET /reports/views

```json
{"data": {
  "site_view": [{"day": "2026-12-18", "sum": 42}, {"day": "2026-12-16", "sum": 17}],
  "food_views": [{"name": "لاته", "id": 21, "sum": 5}, {"name": "اسپرسو", "id": 22, "sum": 2}]
}}
```

| Field | Meaning |
| --- | --- |
| `site_view` | Menu visits per day, newest first, for the last 5 days **that had visits**. Days with no visits are missing, so fill the gaps with 0 when drawing a 5-day chart. |
| `food_views` | Views per food, one entry per food that has views, sorted by food id; `name` is the food’s current `name_fa`. `[]` when there are none. Foods with no views are missing. |

One visitor IP counts at most once per 24 hours. `food_views` counts staff opening a food in the panel (see Foods), not customers.

### GET /reports/ratings

```json
{"data": {"avg_stars": "4.2500000000000000"}}
```

`avg_stars` is the venue’s average rating. It arrives as a decimal string on Postgres, so parse and round it; it is `null` when the venue has no ratings.

## Known issues and open questions

These are known and not fixed yet; work around them until the backend changes.

| Issue | Effect on the frontend |
| --- | --- |
| `NEXT_PUBLIC_API_URL` in the compose example points to `http://laravel:9000/api` | Wrong port (the backend listens on 80), and the browser cannot resolve `laravel`. `NEXT_PUBLIC_*` values are fixed when the image is built, so set a public URL such as `http://localhost:8000/api` at build time. |
| `GET /api/login_with_username` (admin “log in as” route) | Errors on every call; do not use it. |
| Login says whether a username exists | Show one generic “wrong username or password” message for both `422` cases. |
| `stars` has no range check and ratings have no rate limit | Restrict the picker to 1–5 and disable the submit button after one rating. |
| Food views only count staff | Label the chart as panel views, or wait for a fix. |
| No paging on lists | Fine at current sizes; large venues load everything at once. |

- [ ] Confirm which `menu_type` is the café menu and which is the restaurant menu, and how `has_restaurant` is set.
- [ ] Decide whether customer food views should be counted (needs a public endpoint).
