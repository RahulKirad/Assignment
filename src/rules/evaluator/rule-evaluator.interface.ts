import { EventDto } from '../../events/dto/event.dto';
import { Rule, TriggeredRule } from '../../common/types/rule.types';
import { StateService } from '../../state/state.service';

export interface RuleEvaluator {
  evaluate(
    rule: Rule,
    event: EventDto,
    state: StateService,
  ): TriggeredRule | null;
}
