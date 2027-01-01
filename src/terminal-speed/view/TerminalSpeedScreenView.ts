/**
 * TerminalSpeedScreenView.ts
 *
 * A falling drop with two lines to time it by, and the forces on a drop of the radius
 * that the student tries.
 */

import { DerivedProperty, PatternStringProperty, Property } from "scenerystack/axon";
import { type EmptySelfOptions, optionize } from "scenerystack/phet-core";
import type { ScreenViewOptions } from "scenerystack/sim";
import { ChamberNode } from "../../common/view/ChamberNode.js";
import { createDepthDescriptionProperty } from "../../common/view/createDepthDescriptionProperty.js";
import { createDropTimeControl } from "../../common/view/createDropTimeControl.js";
import { DropScreenView } from "../../common/view/DropScreenView.js";
import { createValueProperty } from "../../common/view/formatValue.js";
import { ReadoutListNode } from "../../common/view/ReadoutListNode.js";
import { StringManager } from "../../i18n/StringManager.js";
import { PLATE_GAP, START_LINE_DEPTH, STOP_LINE_DEPTH, TIMED_DISTANCE } from "../../MillikanOilDropConstants.js";
import type { TerminalSpeedModel } from "../model/TerminalSpeedModel.js";
import { ForceBarsNode } from "./ForceBarsNode.js";
import { TerminalSpeedControlPanel } from "./TerminalSpeedControlPanel.js";
import { TerminalSpeedScreenSummaryContent } from "./TerminalSpeedScreenSummaryContent.js";
import { createResultProperty } from "./terminalSpeedDescriptions.js";

export type TerminalSpeedScreenViewOptions = ScreenViewOptions;

export class TerminalSpeedScreenView extends DropScreenView {
  public constructor(model: TerminalSpeedModel, providedOptions?: TerminalSpeedScreenViewOptions) {
    const strings = StringManager.getInstance().getTerminalSpeedStrings();
    const common = StringManager.getInstance().getCommonStrings();
    const { responses } = StringManager.getInstance().getTerminalSpeedA11yStrings();
    const resultProperty = createResultProperty(model);
    const depthDescriptionProperty = createDepthDescriptionProperty(model.depthProperty);

    const stopwatchProperty = new DerivedProperty(
      [model.timer.timeProperty, model.timingStartProperty, model.timingProperty],
      (time, start, timing) => (start === null ? (timing?.duration ?? null) : time - start),
    );
    const readouts = new ReadoutListNode(
      new PatternStringProperty(common.dropPatternStringProperty, {
        number: new DerivedProperty([model.dropIndexProperty], (index) => index + 1),
      }),
      [
        {
          label: strings.lineDistanceStringProperty,
          value: createValueProperty(common.lengthPatternStringProperty, new Property(TIMED_DISTANCE), 2),
        },
        {
          label: strings.stopwatchStringProperty,
          value: createValueProperty(common.secondsPatternStringProperty, stopwatchProperty, 2),
        },
        {
          label: common.speedStringProperty,
          value: createValueProperty(
            common.speedPatternStringProperty,
            new DerivedProperty([model.timingProperty], (timing) => timing?.speed ?? null),
            3,
          ),
        },
      ],
    );
    const timeControl = createDropTimeControl(model, () => depthDescriptionProperty.value);

    super(
      model,
      {
        chamber: new ChamberNode(model.depthProperty, {
          lines: [
            { depth: START_LINE_DEPTH, name: strings.startLineStringProperty },
            { depth: STOP_LINE_DEPTH, name: strings.stopLineStringProperty },
          ],
        }),
        timeControl,
        middleColumn: [readouts, new ForceBarsNode(model)],
        controlPanel: new TerminalSpeedControlPanel(model, resultProperty),
      },
      optionize<TerminalSpeedScreenViewOptions, EmptySelfOptions, ScreenViewOptions>()(
        { screenSummaryContent: new TerminalSpeedScreenSummaryContent(model, resultProperty) },
        providedOptions,
      ),
    );

    // Sighted students watch the drop cross the lines; everyone else hears it.
    const milestones = [
      { depth: START_LINE_DEPTH, response: responses.atStartLineStringProperty },
      { depth: STOP_LINE_DEPTH, response: responses.atStopLineStringProperty },
      { depth: PLATE_GAP, response: responses.landedStringProperty },
    ];
    model.depthProperty.lazyLink((depth, oldDepth) => {
      for (const milestone of milestones) {
        if (oldDepth < milestone.depth && depth >= milestone.depth) {
          timeControl.addAccessibleContextResponse(milestone.response);
        }
      }
    });
  }
}
