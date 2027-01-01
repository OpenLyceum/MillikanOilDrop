/**
 * MillikanOilDropColors.ts
 *
 * Defines all dynamic colors for the simulation using ProfileColorProperty.
 *
 * Each color has two profiles:
 *   - "default"   — used in standard (dark) mode
 *   - "projector" — used when the user enables Projector Mode in Preferences
 *
 * SceneryStack switches profiles automatically; no manual toggling is needed.
 *
 * ── Usage ─────────────────────────────────────────────────────────────────────
 * Import MillikanOilDropColors and pass properties directly to Node's fillProperty or
 * strokeProperty options:
 *
 *   import MillikanOilDropColors from "../../MillikanOilDropColors.js";
 *
 *   new Rectangle( 0, 0, 100, 50, {
 *     fillProperty: MillikanOilDropColors.backgroundColorProperty,
 *   });
 *
 * ── How to add a color ────────────────────────────────────────────────────────
 * Add a new ProfileColorProperty entry to the MillikanOilDropColors object below.
 * Always provide both "default" and "projector" values.
 */
import { ProfileColorProperty } from "scenerystack/scenery";
import MillikanOilDropNamespace from "./MillikanOilDropNamespace.js";

const MillikanOilDropColors = {
  /**
   * Background color for the simulation screen.
   * Deep navy in default mode; white in projector mode.
   */
  backgroundColorProperty: new ProfileColorProperty(MillikanOilDropNamespace, "background", {
    default: "#1a1a2e",
    projector: "#ffffff",
  }),

  /**
   * Primary accent color for highlights, selected items, and key UI elements.
   * Sky blue in default mode; dark navy in projector mode.
   */
  accentColorProperty: new ProfileColorProperty(MillikanOilDropNamespace, "accent", {
    default: "#4fc3f7",
    projector: "#1a1a2e",
  }),

  /**
   * Background fill for control panels and dialogs.
   * Deep blue in default mode; light gray in projector mode.
   */
  panelBackgroundColorProperty: new ProfileColorProperty(MillikanOilDropNamespace, "panelBackground", {
    default: "#16213e",
    projector: "#f5f5f5",
  }),

  /**
   * Border/stroke color for control panels and dialogs.
   * Teal-navy in default mode; medium gray in projector mode.
   */
  panelBorderColorProperty: new ProfileColorProperty(MillikanOilDropNamespace, "panelBorder", {
    default: "#0f3460",
    projector: "#999999",
  }),

  /**
   * Text color for labels, readouts, and general UI text.
   * Near-white in default mode; near-black in projector mode.
   */
  textColorProperty: new ProfileColorProperty(MillikanOilDropNamespace, "text", {
    default: "#e0e0e0",
    projector: "#1a1a1a",
  }),

  // ── Play area ─────────────────────────────────────────────────────────────────

  /** Air in the chamber, and the background of a graph. */
  chamberColorProperty: new ProfileColorProperty(MillikanOilDropNamespace, "chamber", {
    default: "#0d1526",
    projector: "#fafafa",
  }),

  /** Grid lines and the scale of the chamber. */
  gridColorProperty: new ProfileColorProperty(MillikanOilDropNamespace, "grid", {
    default: "#2c3a57",
    projector: "#d5d5d5",
  }),

  /** The two plates. */
  plateColorProperty: new ProfileColorProperty(MillikanOilDropNamespace, "plate", {
    default: "#8a97b1",
    projector: "#8a94a6",
  }),

  /** Signs on the plates. */
  plateSignColorProperty: new ProfileColorProperty(MillikanOilDropNamespace, "plateSign", {
    default: "#10182b",
    projector: "#10182b",
  }),

  /** Axis lines and the outline of a button. */
  axisColorProperty: new ProfileColorProperty(MillikanOilDropNamespace, "axis", {
    default: "#8a97b1",
    projector: "#555555",
  }),

  /** The oil drop, and the measured charges. */
  oilColorProperty: new ProfileColorProperty(MillikanOilDropNamespace, "oil", {
    default: "#ffd54f",
    projector: "#a86500",
  }),

  /** Lines between which the fall is timed. */
  timingLineColorProperty: new ProfileColorProperty(MillikanOilDropNamespace, "timingLine", {
    default: "#aed581",
    projector: "#33691e",
  }),

  /** Electric field between the plates. */
  fieldColorProperty: new ProfileColorProperty(MillikanOilDropNamespace, "field", {
    default: "#5c6f9c",
    projector: "#9fb0d6",
  }),

  /** Weight minus buoyancy. */
  netWeightColorProperty: new ProfileColorProperty(MillikanOilDropNamespace, "netWeight", {
    default: "#4dd0e1",
    projector: "#00707c",
  }),

  /** Drag on the drop. */
  dragColorProperty: new ProfileColorProperty(MillikanOilDropNamespace, "drag", {
    default: "#f48fb1",
    projector: "#ad1457",
  }),

  /** Electric force on the drop. */
  electricForceColorProperty: new ProfileColorProperty(MillikanOilDropNamespace, "electricForce", {
    default: "#ffb74d",
    projector: "#bf4a00",
  }),

  /** Multiples of the spacing that the student tries. */
  spacingLineColorProperty: new ProfileColorProperty(MillikanOilDropNamespace, "spacingLine", {
    default: "#4fc3f7",
    projector: "#1565c0",
  }),

  /** The drop on which the spacing was tested. */
  newDropColorProperty: new ProfileColorProperty(MillikanOilDropNamespace, "newDrop", {
    default: "#ce93d8",
    projector: "#6a1b9a",
  }),

  /** Text about something that went right. */
  successColorProperty: new ProfileColorProperty(MillikanOilDropNamespace, "success", {
    default: "#aed581",
    projector: "#33691e",
  }),

  /** Text about something to reconsider. */
  warningColorProperty: new ProfileColorProperty(MillikanOilDropNamespace, "warning", {
    default: "#ffb74d",
    projector: "#bf360c",
  }),

  // ── Light control surfaces ───────────────────────────────────────────────────
  // White chrome (combo boxes, flat push buttons, editable input fields) stays light
  // in both profiles; its text stays dark. Same values in default and projector mode,
  // but defined here so every color lives in one themeable place.

  /** Fill of light control surfaces: combo-box button/list, editable input fields. */
  controlSurfaceColorProperty: new ProfileColorProperty(MillikanOilDropNamespace, "controlSurface", {
    default: "#ffffff",
    projector: "#ffffff",
  }),

  /** Fill of a disabled control surface (grayed-out editable input field). */
  controlSurfaceDisabledColorProperty: new ProfileColorProperty(MillikanOilDropNamespace, "controlSurfaceDisabled", {
    default: "#cccccc",
    projector: "#cccccc",
  }),

  /** Text on light control surfaces: combo items, flat-button labels, field values, preferences. */
  controlSurfaceTextColorProperty: new ProfileColorProperty(MillikanOilDropNamespace, "controlSurfaceText", {
    default: "#1a1a1a",
    projector: "#1a1a1a",
  }),
};

export default MillikanOilDropColors;
