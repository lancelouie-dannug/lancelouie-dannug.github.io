# Binangonan Plaza: 3D baseline

A three.js walk-around of Santa Ursula Parish Church (Binangonan, Rizal) and the plaza in front of it.
**It is a rough baseline, not an accurate model.** No map geometry, photos or measurements went into it.

## Run

```bash
python3 -m http.server 8000
```

Then open <http://localhost:8000/binangonan-plaza/>. Opening `index.html` straight from disk does not work.

## What it rests on

| Part | Basis |
| --- | --- |
| Two-tier Baroque facade, pediment, arched door, pilasters, rose window | Written descriptions (Wikipedia, NCCA notice) |
| Three-tier octagonal tower on a square base, dome and cross, St. Ursula statue | Written descriptions (NCCA notice, blog) |
| Sizes, colours, window layout, nave | Estimated |
| Tower on the viewer's right | Assumed: "right side" in the sources is ambiguous |
| Plaza, paths, roads, trees, benches, lamps, neighbouring buildings | Invented placeholders |
| Compass orientation | Unknown |

Sources: [Wikipedia](https://en.wikipedia.org/wiki/Binangonan_Church),
[NCCA notice](https://ncca.gov.ph/wp-content/uploads/2024/11/11-04-2024-Santa-Ursula-Church-Binangonan-Rizal-Notice-to-the-Public.pdf),
[blog](http://benjielayug.com/2021/12/church-of-st-ursula-binangonan-rizal.html).
These were read as search summaries only, not the pages themselves.

## Making it accurate

1. Replace the placeholders in `layout.json` with real footprints (OpenStreetMap, which requires attribution).
2. Get photos of the facade, tower and all four sides of the plaza, taken on site or openly licensed.
3. Measure one known length, such as the facade width, to fix the scale.

Google Maps and Street View imagery should not be traced or copied into the model: Google's terms do not allow it.

three.js 0.188.0 is bundled in `vendor/` (MIT, see `vendor/three.LICENSE`).
