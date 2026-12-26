import type { Scenario } from '../../types/game';
import { airportLuggageScenario } from './airportLuggage';
import { britishPenpalScenario } from './britishPenpal';
import { camdenBargainScenario } from './camdenBargain';
import { cinemaHangoutScenario } from './cinemaHangout';
import { londonCafeScenario } from './londonCafe';
import { londonTubeScenario } from './londonTube';
import { politeMessageScenario } from './politeMessage';
import { restaurantMixupScenario } from './restaurantMixup';

export const ALL_SCENARIOS: Scenario[] = [
  londonCafeScenario,
  airportLuggageScenario,
  camdenBargainScenario,
  politeMessageScenario,
  londonTubeScenario,
  britishPenpalScenario,
  restaurantMixupScenario,
  cinemaHangoutScenario,
];

export function getScenarioById(id: string): Scenario | undefined {
  return ALL_SCENARIOS.find((s) => s.id === id);
}
