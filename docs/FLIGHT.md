# Flying: the axes

The Atlas has four movement axes and one aim axis, and they combine. Press forward while aiming up
and you climb at that angle — up and forward is one diagonal, not two separate moves.

| axis | keys | what it does |
| --- | --- | --- |
| forward | W / S, ↑ / ↓ | Forward and back — along the aim when aim flight is on |
| strafe | A / D, ← / → | Sideways |
| lift | E / Space, Q | Straight up and straight down |
| pitch | R / V, PgUp / PgDn | Aim up and down; hold to sweep the sky |

**Aim flight is on by default** (toggle with `x`). Forward follows the aim, pitch included.
Level flight keeps forward on the horizon, which is easier for reading a district and is one key away.

- A single click of ▲ or ▼ moves the aim about 6°; hold it and it sweeps at about 8 steps a second.
- Aim keys: r / pageup up, v / pagedown down. Dragging looks, and the right stick looks on a pad.
- Every combined input is normalised, so a diagonal is the same speed as a straight line — otherwise the geometry of the space would reward flying sideways-and-up.
- The aim is clamped to ±76°, which is the camera's own limit.

## Try it

1. Hold `R` until the readout says about 30° up.
2. Hold `W` — you climb. Hold `W` and `D` — you climb and slide right, one diagonal.
3. Press `X` and hold `W` again: you move forward on the horizon, and `E` is still the way up.
