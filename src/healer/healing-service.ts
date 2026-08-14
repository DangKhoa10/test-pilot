import type { AutomationHealer, RepairResult } from '../types/repair';
import type { FailureContext } from '../types/failure';
import { assertRepairAllowed } from './repair-policy';
import { writeRepairAudit } from './repair-audit';

export interface HealingServiceOptions {
  workspaceRoot: string;
  repairReportDirectory: string;
}

export class HealingService {
  constructor(
    private readonly healer: AutomationHealer,
    private readonly options: HealingServiceOptions,
  ) {}

  async heal(failure: FailureContext): Promise<RepairResult> {
    if (failure.classification !== 'AUTOMATION_FAIL') {
      throw new Error(`Healing rejected: ${failure.classification} is not eligible.`);
    }

    const proposal = await this.healer.investigate(failure);
    assertRepairAllowed(this.options.workspaceRoot, failure, proposal);
    const result = await this.healer.repair(proposal);
    await writeRepairAudit(
      this.options.repairReportDirectory,
      this.healer.providerName,
      proposal,
      result,
    );
    return result;
  }
}
