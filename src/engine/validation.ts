import type { Scenario } from '../types/game';

/**
 * Vérifie l'intégrité structurelle du graphe d'un scénario :
 * - startStepId valide
 * - aucun identifiant dupliqué
 * - aucune transition nextStepId cassée
 * - aucun nœud orphelin / inatteignable
 * - aucun cycle
 * - au moins 5 étapes et 2 mécaniques distinctes
 */
export function validateScenario(scenario: Scenario): string[] {
  const errors: string[] = [];
  const stepMap = new Map<string, (typeof scenario.steps)[number]>();

  if (!scenario.id || !scenario.title) {
    errors.push('Scenario is missing id or title');
  }

  if (scenario.steps.length < 5) {
    errors.push(`[${scenario.id}] Expected at least 5 steps, found ${scenario.steps.length}`);
  }

  for (const step of scenario.steps) {
    if (stepMap.has(step.id)) {
      errors.push(`[${scenario.id}] Duplicate step id "${step.id}"`);
    }
    stepMap.set(step.id, step);

    if (step.type === 'choice' && step.options.length < 3) {
      errors.push(`[${scenario.id}] Choice step "${step.id}" has fewer than 3 options`);
    }
    if (step.type === 'builder' && step.correctSequence.length === 0) {
      errors.push(`[${scenario.id}] Builder step "${step.id}" has empty correctSequence`);
    }
    if (step.type === 'free_text') {
      if (step.criteria.length === 0) {
        errors.push(`[${scenario.id}] Free-text step "${step.id}" has no criteria`);
      }
      if (
        step.minCriteriaToPass < 1 ||
        step.minCriteriaToPass > step.criteria.length
      ) {
        errors.push(
          `[${scenario.id}] Free-text step "${step.id}" has invalid minCriteriaToPass (${step.minCriteriaToPass}/${step.criteria.length})`,
        );
      }
    }
  }

  const distinctTypes = new Set(scenario.steps.map((s) => s.type));
  if (distinctTypes.size < 2) {
    errors.push(`[${scenario.id}] Scenario should mix at least 2 step types`);
  }

  if (!stepMap.has(scenario.startStepId)) {
    errors.push(`[${scenario.id}] Missing startStepId "${scenario.startStepId}"`);
    return errors;
  }

  const visited = new Set<string>();
  const visiting = new Set<string>();

  function getNextIds(stepId: string): Array<string | null> {
    const step = stepMap.get(stepId);
    if (!step) return [];
    if (step.type === 'choice') {
      return step.options.map((o) => o.nextStepId);
    }
    return [step.nextStepId];
  }

  function dfs(stepId: string): void {
    if (visiting.has(stepId)) {
      errors.push(`[${scenario.id}] Cycle detected involving step "${stepId}"`);
      return;
    }
    if (visited.has(stepId)) return;

    visiting.add(stepId);
    visited.add(stepId);

    for (const nextId of getNextIds(stepId)) {
      if (nextId === null) continue;
      if (!stepMap.has(nextId)) {
        errors.push(`[${scenario.id}] Step "${stepId}" links to missing step "${nextId}"`);
      } else {
        dfs(nextId);
      }
    }

    visiting.delete(stepId);
  }

  dfs(scenario.startStepId);

  for (const step of scenario.steps) {
    if (!visited.has(step.id)) {
      errors.push(`[${scenario.id}] Unreachable orphan step "${step.id}"`);
    }
  }

  // Verify at least one path terminates cleanly (nextStepId === null)
  const hasExit = scenario.steps.some((step) =>
    step.type === 'choice'
      ? step.options.some((o) => o.nextStepId === null)
      : step.nextStepId === null,
  );
  if (!hasExit) {
    errors.push(`[${scenario.id}] Scenario has no terminating step (nextStepId: null)`);
  }

  return errors;
}

export function validateAllScenarios(scenarios: Scenario[]): string[] {
  const errors: string[] = [];
  const seenIds = new Set<string>();

  for (const scenario of scenarios) {
    if (seenIds.has(scenario.id)) {
      errors.push(`Duplicate scenario id "${scenario.id}"`);
    }
    seenIds.add(scenario.id);
    errors.push(...validateScenario(scenario));
  }

  return errors;
}
