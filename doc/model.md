# Model — Millikan Oil Drop

Educator-facing description of what this simulation models. For the code, see
[implementation-notes.md](implementation-notes.md).

## Overview

Tiny oil drops drift in the air between two horizontal plates. Students should leave able to

- explain why a small drop falls at a steady speed, and get its radius from that speed;
- find the size and sign of a charge from the voltage that holds the drop still;
- recognize a common unit in a set of charges with errors, and say why a fraction of that unit would fit as well;
- tell a random error from a systematic one.

## Quantities and units

| Quantity | Symbol | Units | Value or range |
|---|---|---|---|
| Radius of a drop | a | µm | about 0.5 to 1.5 |
| Density of the oil | ρ | kg/m³ | 875 |
| Density of the air | ρₐ | kg/m³ | 1.2 |
| Gravitational acceleration | g | m/s² | 9.81 |
| Viscosity of the air | η | Pa·s | 1.82 × 10⁻⁵ |
| Length in the correction for small drops | b/p | µm | 0.0809 |
| Distance between the plates | d | mm | 5 |
| Voltage | V | V | 0 to 600, either way |
| Elementary charge | e | C | 1.602 × 10⁻¹⁹ |
| Charge of a drop | q | C | 1 to 7 e, either sign |

## Governing equations

- Weight minus buoyancy: W = (4/3) π a³ (ρ − ρₐ) g
- Drag at speed v: F = 6π η a v / (1 + b/(p a))
- Electric force: q V / d

The drop always moves at the speed at which these balance. Without a field, W = F gives the radius. When the drop hovers, W = |q| V / d
gives the charge.

The divisor in the drag is the correction Millikan used. Small drops slip between the molecules of the air, so the drag is weaker than
Stokes's law says. It is always part of the motion. On the Quantization screen, students can leave it out of the analysis: every charge
then comes out 8 to 25 % too large, most of all for the smallest drops, and the common spacing disappears.

## What each screen judges

- **Terminal Speed** — the timing counts if the drop fell 2.00 mm to within 5 % while the stopwatch ran. The radius is right if the two
  forces agree to within 4 %.
- **Suspend** — the drop hovers if the forces cancel to within 1.5 % of its weight.
- **Quantization** — a charge misses a line if it is more than 2.5 standard deviations away. A spacing fits if at most one charge in ten
  misses. It is accepted if no spacing more than about 5 % larger fits too. The error bars show two standard deviations.

The random errors are 1 % of the speed and 0.5 % of the voltage (one standard deviation). That makes about 1.6 % of the charge, so the
error bars grow with the charge.

## Simplifications

- A drop reaches its terminal speed in about 10⁻⁵ s. The simulation skips that time.
- Brownian motion is left out. In a real chamber it blurs a 2 mm fall by about 1 %, and the smallest drops visibly jitter.
- The field is uniform, the air is still, and drops neither evaporate nor change their charge.
- Every drop is drawn at the same size, hundreds of times larger than to scale.
- On the Suspend screen the radius is given, as if the drop had been timed first. A drop on a plate can be lifted off again; a real one
  would stick.

## Suggested questions

1. Two drops fall at different speeds. Drop B is twice as fast. Is its radius twice as large? Time two drops and compare.
2. Hold a drop still, and then reverse the plates. Compare its speed with its speed at zero voltage.
3. Which spacings other than 1.6 × 10⁻¹⁹ C put all charges on lines? What would you have to observe to prefer one of them?
4. Without the correction, can more drops rescue the result?

## References

- R. A. Millikan, "On the Elementary Electrical Charge and the Avogadro Constant", *Physical Review* 2, 109 (1913).
- H. Fletcher, "My work with Millikan on the oil-drop experiment", *Physics Today* 35 (6), 43 (1982).
