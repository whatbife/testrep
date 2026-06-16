---
name: Crop enum values — gender/case rules
description: The economicPotential and other enums use specific forms; using wrong gender causes ZodError on every crop endpoint.
---

## Rule
`economicPotential` DB values and OpenAPI enum must be **masculine**: `baixo`, `medio`, `alto`, `muito_alto`.
Do NOT use feminine forms (`baixa`, `media`, `alta`) for this field.

**Why:** The OpenAPI spec defines `economicPotential` enum with masculine endings. Drizzle stores whatever you `INSERT`/`UPDATE`; Zod validates on the way out, so a mismatch causes a 500 on every `/api/crops` call.

**How to apply:** Any SQL UPDATE that sets `economic_potential` must use `'baixo'`, `'medio'`, `'alto'`, or `'muito_alto'`. Other tolerance/resistance fields (`fire_resistance`, `drought_tolerance`, `flood_tolerance`) use feminine endings (`baixa`, `media`, `alta`, `muito_alta`) — only `economicPotential` is masculine.
