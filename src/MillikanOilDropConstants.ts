/**
 * MillikanOilDropConstants.ts
 *
 * Every named numeric constant shared across the simulation. Layout values are in
 * screen pixels. The model measures in units that suit a drop: micrometers for radii,
 * millimeters for lengths, femtonewtons for forces and 10⁻¹⁹ C for charges.
 */

import { Range } from "scenerystack/dot";
import { PhetFont } from "scenerystack/scenery-phet";
import MillikanOilDropNamespace from "./MillikanOilDropNamespace.js";

// ── Layout / chrome (screen pixels) ───────────────────────────────────────────

/** Margin between the screen edge and edge-anchored controls (e.g. Reset All). */
export const SCREEN_VIEW_MARGIN = 20;

/** Corner radius shared by control panels and dialogs. */
export const PANEL_CORNER_RADIUS = 6;

/** Width of the control panel on the right of every screen. */
export const CONTROL_PANEL_WIDTH = 250;

/** Vertical spacing between rows of a control panel. */
export const CONTROL_SPACING = 8;

/** Width of the chamber, with its scale. */
export const CHAMBER_WIDTH = 320;

/** Left edge and width of the column between the chamber and the control panel. */
export const MIDDLE_COLUMN_LEFT = 368;
export const MIDDLE_COLUMN_WIDTH = 358;

export const FONTS = {
  TITLE: new PhetFont({ size: 14, weight: "bold" }),
  LABEL: new PhetFont(13),
  SMALL: new PhetFont(11),
} as const;

// ── Time ─────────────────────────────────────────────────────────────────────

/** Simulated seconds per real second. */
export const SLOW_TIME_FACTOR = 0.5;
export const NORMAL_TIME_FACTOR = 1;
export const FAST_TIME_FACTOR = 4;

/** Time covered by one press of the step button (s). */
export const STEP_BUTTON_TIME = 0.25;

// ── Oil, air and chamber ─────────────────────────────────────────────────────

/** Density of the oil less the density of the air it displaces (kg/m³). */
export const DENSITY_DIFFERENCE = 875 - 1.2;

/** Gravitational acceleration (m/s²). */
export const GRAVITY = 9.81;

/** Viscosity of air (Pa·s). */
export const AIR_VISCOSITY = 1.82e-5;

/**
 * Length in the correction for small drops (µm): Millikan's constant, 8.2 × 10⁻³ Pa·m,
 * divided by the air pressure of 101.3 kPa.
 */
export const SLIP_LENGTH = 0.0809;

/** Distance between the plates (mm). */
export const PLATE_GAP = 5;

/** The elementary charge (10⁻¹⁹ C). */
export const ELEMENTARY_CHARGE = 1.602;

// ── Terminal Speed screen ────────────────────────────────────────────────────

/** Depths below the top plate (mm). */
export const RELEASE_DEPTH = 1;
export const START_LINE_DEPTH = 1.5;
export const STOP_LINE_DEPTH = 3.5;
export const TIMED_DISTANCE = STOP_LINE_DEPTH - START_LINE_DEPTH;

/** The timing counts if the drop fell the timed distance to within this fraction. */
export const TIMING_TOLERANCE = 0.05;

/** The forces count as balanced when they differ by no more than this fraction. */
export const BALANCE_TOLERANCE = 0.04;

/** Radius of a drop (µm). */
export const RADIUS_RANGE = new Range(0.5, 1.6);
export const RADIUS_DEFAULT = 0.8;

/** Radii of the drops to time (µm). */
export const TIMED_DROP_RADII: readonly number[] = [1.12, 0.74, 1.36, 0.88, 1.24, 0.62];

// ── Suspend screen ───────────────────────────────────────────────────────────

/** Voltage between the plates (V). */
export const VOLTAGE_RANGE = new Range(0, 600);

/** Where a new drop appears (mm below the top plate). */
export const SUSPEND_START_DEPTH = 2.5;

/** A drop hovers when the forces on it cancel to within this fraction of its weight. */
export const HOVER_TOLERANCE = 0.015;

// ── Quantization screen ──────────────────────────────────────────────────────

/** The same seed every time, so that a whole class sees the same drops. */
export const DROP_SEED = 1913;
export const DROP_COUNT = 30;
export const MAX_ELEMENTARY_CHARGES = 7;

/** Voltage that holds a drop still (V). */
export const HOVER_VOLTAGE_RANGE = new Range(150, 550);

/** Standard deviations of the two measurements, as fractions. */
export const SPEED_ERROR = 0.01;
export const VOLTAGE_ERROR = 0.005;

/** Drops measured per press, and the fewest that say something about the spacing. */
export const DROPS_PER_BATCH = 5;
export const MIN_DROPS_TO_CHECK = 10;

/** Distance between the lines on the graph (10⁻¹⁹ C). */
export const SPACING_RANGE = new Range(0.5, 4);
export const SPACING_DEFAULT = 2.5;
export const SPACING_STEP = 0.01;

/** A charge misses a line when it is more than this many standard deviations away. */
export const MISS_THRESHOLD = 2.5;

/** The lines fit when no more than this fraction of the charges miss. */
export const MISS_FRACTION = 0.1;

/** The spacing counts as the largest one that fits down to this fraction of it. */
export const LARGEST_SPACING_TOLERANCE = 0.95;

MillikanOilDropNamespace.register("MillikanOilDropConstants", {
  SCREEN_VIEW_MARGIN,
  PANEL_CORNER_RADIUS,
  CONTROL_PANEL_WIDTH,
});
