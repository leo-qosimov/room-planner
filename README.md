# Room Planner

Work out where the furniture goes **before** you drag it across the floor to find
out. Type in your room's measurements, move everything around at exact proportions,
walk through the result in 3D, and get told immediately when the door won't open or
you can't squeeze past the bed.

One HTML file. No build step, no dependencies, no server, no account.

**[Try it →](https://leo-qosimov.github.io/room-planner/)**

---

## Why

You've just moved into a new place — a dorm room, a first flat — and everything is
still in boxes. Measuring once and trying six arrangements on screen takes a couple
of minutes. Doing it by shoving a wardrobe around takes an afternoon, and you find
out about the problems last.

Floor plans lie by omission, though. An arrangement can look fine on paper and still
leave you turning sideways to reach the wardrobe, or a desk chair that hits the bed
when you push it back. So this one keeps measuring while you drag, and says so out
loud when something won't work.

The defaults are one real 251 × 367 cm room. Every dimension is editable, so it
works for any rectangular space.

## What it does

**Plan view.** Everything drawn to scale on a 10 cm grid. Drag to move; pieces snap
flush to walls and align to each other's edges. Selecting something draws dimension
lines out to all four walls with live numbers on them.

**3D view.** Orbit around the room, or stand inside it at eye height and walk with
`W A S D`. Furniture is draggable in 3D too — click a piece and slide it along the
floor. Timber floor, skirting, daylight pooling from the windows, contact shadows.

**Live measurements.** Width, depth and height in both centimetres and feet/inches,
exact position from the top-left corner, and a clearance cross showing free floor on
each side — amber under 55 cm, red on contact. There's a tape measure for anything
else (`M`, then drag).

**Fit checks that actually check.** Recomputed on every move:

| Check | What it catches |
| --- | --- |
| Overlaps | Two pieces occupying the same floor |
| Door swing | Anything inside the door's arc |
| Walkways | Gaps under 55 cm between pieces |
| Reachability | Furniture with no walkable route from the door |
| Windows | Tall furniture covering glass above the sill height |
| Chair pull-out | Less than ~75 cm behind a desk |
| Closet doors | Less than ~60 cm in front of the doors |
| AC airflow | Tall furniture sitting in the unit's throw |
| Ceiling | Anything taller than the room |

The dot field on the floor is the reachability result: a flood fill from the door
across cells where a 54 cm-wide person actually fits, then grown back out to show
the floor you can get to. Amber dots are reachable only by turning sideways.
Floor that never lights up is floor you've stranded behind furniture.

## Use it for your own room

Nothing is hard-coded into the UI — you can retarget it without touching the source:

1. Open **Windows, door & room** in the right rail and set your width, length and
   ceiling height.
2. Drag the windows and door along the walls to where yours actually are, or type
   an offset from the corner. Set the sill height — it's what decides whether a
   piece of furniture blocks the glass or passes under it.
3. Add furniture from the catalogue, then edit its width/depth/height in the
   inspector. **Custom item** is a blank box for anything not listed.
4. Your layout saves to `localStorage` automatically, so it's still there next time.

To change the *defaults* instead, edit these near the top of the script:

```js
const DEFAULT_ROOM = { w: 251, d: 367, h: 250 };   // cm
const CATALOG = [ /* the pieces offered in the Add furniture panel */ ];
const PRESETS = { /* the named layouts in the top bar */ };
```

Furniture rotation follows one convention throughout: **local +y is the front of a
piece** — the foot of a bed, the doors of a wardrobe, the side of a desk you sit at.
So `rot: 0` faces +y (down the plan), `90` faces −x, `180` faces −y, `270` faces +x.
The clearance checks rely on this, so keep to it when adding furniture types.

## Keyboard

| | |
| --- | --- |
| `drag` | move a piece |
| `R` / `shift`+`R` | rotate 90° |
| `←↑↓→` | nudge 1 cm (`shift` for 10 cm) |
| `D` | duplicate |
| `delete` | remove |
| `esc` | deselect |
| `1` / `2` | plan view / 3D view |
| `M` | tape measure |
| `ctrl`+`Z` | undo (`shift` to redo) |
| `W A S D` | walk, when standing inside in 3D |

## How it's built

Vanilla JavaScript and two `<canvas>` elements. No framework, no WebGL, no
libraries — the only network request is a Google Fonts stylesheet, and it degrades
to system fonts without it.

- **Plan view** is straightforward 2D canvas at a computed cm-to-pixel scale.
- **3D view** is a small software renderer: geometry is decomposed into boxes, each
  box into six quads, quads are back-face culled against the camera, sorted by
  centroid distance and painted back to front. Lighting is a three-term rig — warm
  key, cool fill, hemisphere ambient — with a vertical gradient per face. Picking
  casts a ray from the cursor and does a slab test against each piece's oriented
  bounding box; dragging intersects that ray with the floor plane.
- **Circulation** rasterises the furniture onto a 5 cm grid, runs a two-pass chamfer
  distance transform, thresholds it at body radius, and flood fills from the door.

Roughly 1,700 lines, all in one file.

## Development

The single source file is `index.html` — edit it directly and reload.

`src/room-planner.html` is the same page with the `<!doctype>`/`<head>`/`<body>`
wrapper removed, for hosts that supply their own. Regenerate it after changing
`index.html`:

```bash
node build.js strip index.html src/room-planner.html
```

## License

MIT — see [LICENSE](LICENSE). Do what you like with it.
