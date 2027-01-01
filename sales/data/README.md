# SEBA product catalog

`catalog.json` is the product list used by the GitHub Pages version of `/sales/`. Add one object to its `products` array for each real product. Do not enter sample prices or stock as real inventory.

Required fields:

- `id`: unique integer, for example `1001`
- `name`: product name
- `category`: one of `desktop`, `laptop`, `cpu`, `motherboard`, `ram`, `storage`, `graphics`, `psu`, `case`, `cooler`, `monitor`, `keyboard`, `audio`, `network`, `printer`, `accessories`, `cables`
- `price`: current price in BDT (number)
- `stock`: current quantity (number)

Optional fields:

- `brand`, `model`, `warranty`, `description`
- `image`: path to an image committed under `sales/assets/products/`, such as `assets/products/1001.jpg`
- `featured`: `true` or `false`
- `previousPrice`: previous BDT price when it is genuine
- `specs`: object of specification labels and values, for example `{"Memory type":"DDR4","Socket":"AM4"}`

Example object (format demonstration only; replace it with real product details before adding it to `products`):

```json
{
  "id": 1001,
  "name": "Product name",
  "category": "ram",
  "brand": "Brand name",
  "model": "Model number",
  "price": 0,
  "stock": 0,
  "warranty": "Confirm with SEBA",
  "image": "assets/products/1001.jpg",
  "featured": false,
  "description": "Add accurate product information.",
  "specs": {"Memory type": "DDR4", "Capacity": "16 GB"}
}
```

The example values are placeholders, not an actual offer. Add product photos to `sales/assets/products/` and commit the JSON and photo together. Then push the changes to GitHub; GitHub Pages will publish them automatically. If no products exist yet, keep `products` as an empty array. A missing or invalid JSON file falls back to the existing empty-catalog message.
When an HTTPS backend is deployed, `sales/runtime.js` can use its public `/api/content` endpoint via the non-secret `publicApiBase` setting. That endpoint must expose published products only. Leave the setting empty to use this static JSON catalog. GitHub Pages cannot run the Node admin server or SQLite itself.