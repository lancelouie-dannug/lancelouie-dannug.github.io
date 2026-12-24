# Handoff (as of 2026-12-24)

Read this and `README.md` before changing the model.

## Where things are

- Branch `claude/serene-fermi-14izro`. No pull request; not merged, so not on the live site.
- Private preview: <https://claude.ai/artifact/YbK3ix7V8Cg79vN37AJBCx> (artifact `ffd5b55e-44a9-4fcd-97ad-a3ffec12e815`).
- To update the preview: run `tools/make_preview.py OUTPUT_DIR`, then publish the changed files to that artifact.

## Current state

- "Binangonan Plaza" means **Ynares Plaza**, the covered court (confirmed by the owner).
- Its stage is at the J. P. Rizal Avenue end (confirmed by the owner). The stage's look is a guess.
- All 890 mapped buildings have invented windows, roofs and shopfronts (`blocks.js`).
- Orbit view, plus walk mode with drag-to-look, on-screen arrows and optional mouse lock (L).
- The owner reports walking and mouse lock work in the preview, and walking is smooth.

## Open

- No photos yet. Photos of the stage, court roof, church front and nearby landmarks would help most.
- Offered, not yet approved: network access to Wikimedia Commons for church photos.
- Frame rate on a phone has not been measured.

## Notes

- Positions and outlines come from OpenStreetMap and have not been checked on site.
- Do not trace or copy Google Maps or Street View imagery into the model.
- Map data was fetched from `api.openstreetmap.org`; `overpass-api.de` reset the connection when tried.
