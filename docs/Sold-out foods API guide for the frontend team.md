# Sold-out foods: API guide for the frontend team

Dec 27, 2026 · @amirghasempoor

## Summary

Managers can now mark a food as sold out, and customers see it on the menu. Every food has a new boolean field, `is_available`: `true` means on sale, `false` means sold out.

| Where | What the frontend does |
| --- | --- |
| Manager panel, food list | Show a sold-out toggle per food; it calls `POST /api/foods/{id}/availability` |
| Customer menu | Read `is_available` on each food and show sold-out foods greyed out with a badge |

No other endpoint, field or response changed. The backend needs `php artisan migrate` before this works.

## Manager panel: POST /api/foods/{id}/availability

Sets one food to sold out or back on sale. Requires a manager or admin token: `Authorization: Bearer <token>`.

| Field | Rules |
| --- | --- |
| `is_available` | required; `0` = sold out, `1` = available. JSON `true` and `false` also work. |

```http
POST /api/foods/21/availability
Authorization: Bearer 12|AbC…
Accept: application/json
Content-Type: application/json

{"is_available": false}
```

Success, status 200 (the message is in the manager’s language):

```json
{"message": "The operation was successful."}
```

The response does not include the food. Flip the toggle in the UI on success, or reload the list.

| Status | When |
| --- | --- |
| 401 | Missing or expired token |
| 403 | The food belongs to another venue, or the user is not a manager or admin |
| 404 | No food with that id |
| 422 | `is_available` missing or not a boolean; the error is in `errors.is_available` |

The current state comes from `is_available` in `GET /api/foods?menu_type={1|2}` and `GET /api/foods/{id}`.

## Customer menu: is\_available on each food

The public `GET /api/home/menu_items?username={username}&menu_type={1|2}` now returns `is_available` on every food. Sold-out foods are still in the response; the frontend decides how to show them.

```json
{"data": [
  {"id": 7, "name": "Hot drinks", "name_fa": "نوشیدنی گرم", "foods": [
    {"id": 21, "name_fa": "لاته", "price": "120000", "is_recommended": true,
     "is_available": false, "image": "http://…/storage/food/3/….jpg", "…": "…"}
  ]}
]}
```

Display:

- Keep the food in its usual place, so customers know it exists.
- Grey out the card or lower its opacity, and add a "ناموجود" / “Sold out” badge.
- Keep the price visible but muted.
- When ordering is added later, disable the add button for sold-out foods.

The menu shows the state at load time. A food marked sold out while a customer has the page open updates on their next reload.

## Rules to know

| Rule | Detail |
| --- | --- |
| New foods | Start available. `POST /api/foods` does not take `is_available`. |
| Existing foods | Became available when the migration ran. |
| Editing a food | `POST /api/foods/{id}` does not change `is_available`, so a sold-out food stays sold out after an edit. Don’t send the field in the edit form. |
| Who can change it | The venue’s manager for their own foods; an admin for any food. |
| Recommended and sold out | Independent flags: a food can be both. Show the sold-out badge over the recommended one. |
| Field type | Always a JSON boolean, `true` or `false`, never `0` or `1`. |
