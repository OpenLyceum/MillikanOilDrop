/**
 * Memory-leak regression suite (fleet standard).
 *
 * List every model/view object that links Properties, adds listeners, or owns child
 * nodes, with a factory that builds a fresh instance. The shared harness in
 * tests/helpers/memoryLeak.ts (template-owned) checks that each one is garbage
 * collected after dispose() and leaves no survivors across repeated cycles
 * (idempotentDispose: true also checks a second dispose()).
 */

import { TimeModel } from "../src/common/TimeModel.js";
import { QuantizationModel } from "../src/quantization/model/QuantizationModel.js";
import { SuspendModel } from "../src/suspend/model/SuspendModel.js";
import { TerminalSpeedModel } from "../src/terminal-speed/model/TerminalSpeedModel.js";
import { describeDisposalLeaks } from "./helpers/memoryLeak.js";

describeDisposalLeaks([
  { name: "TimeModel", create: () => new TimeModel(), idempotentDispose: true },
  { name: "TerminalSpeedModel", create: () => new TerminalSpeedModel() },
  { name: "SuspendModel", create: () => new SuspendModel() },
  { name: "QuantizationModel", create: () => new QuantizationModel() },
]);
