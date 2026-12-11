export interface UnitEconomicsInputs {
  campusSize: number; // total students on campus
  adoptionPct: number; // 0-100% of students using Half-Plate
  ordersPerStudentPerWeek: number; // baseline weekly orders per active student
  shareRatePct: number; // % of their orders done via Half-Plate
  averageOrderValue: number; // ₹ AOV
  deliveryCostPerOrder: number; // ₹ delivery cost per order
  upliftPerStudentPerWeek: number; // incremental orders per week from adopted students
  platformMarginPct: number; // % contribution margin on AOV
  pilotSetupCost: number; // ₹ one-time campus pilot setup
  cannibalizationPct: number; // % of Half-Plate splits that replace 2 solo orders instead of recovering non-consumption
}

export interface UnitEconomicsOutputs {
  halfPlateOrdersPerWeek: number;
  deliveryCostSavedPerWeek: number;
  incrementalOrdersPerWeek: number;
  netIncrementalOrdersPerWeek: number;
  cannibalizedSoloOrdersPerWeek: number;
  incrementalGmvPerWeek: number;
  weeklyNetValue: number;
  breakEvenWeeks: number;
}

export const DEFAULT_ECONOMICS_INPUTS: UnitEconomicsInputs = {
  campusSize: 3000,
  adoptionPct: 28,
  ordersPerStudentPerWeek: 2.2,
  shareRatePct: 35,
  averageOrderValue: 180,
  deliveryCostPerOrder: 40,
  upliftPerStudentPerWeek: 0.6,
  platformMarginPct: 16,
  pilotSetupCost: 150000,
  cannibalizationPct: 20,
};

export function computeUnitEconomics(inputs: UnitEconomicsInputs): UnitEconomicsOutputs {
  const adoption = inputs.adoptionPct / 100;
  const shareRate = inputs.shareRatePct / 100;
  const margin = inputs.platformMarginPct / 100;
  const cannibalization = inputs.cannibalizationPct / 100;

  // Section 8.6 formulas + cannibalization stress test
  const halfPlateOrdersPerWeek =
    inputs.campusSize * adoption * inputs.ordersPerStudentPerWeek * shareRate;
  const deliveryCostSavedPerWeek =
    halfPlateOrdersPerWeek * (inputs.deliveryCostPerOrder / 2);
  const incrementalOrdersPerWeek =
    inputs.campusSize * adoption * inputs.upliftPerStudentPerWeek;

  // If a fraction of Half-Plate orders replace solo orders, subtract half of those orders from net order uplift
  const cannibalizedSoloOrdersPerWeek = halfPlateOrdersPerWeek * cannibalization * 0.5;
  const netIncrementalOrdersPerWeek = incrementalOrdersPerWeek - cannibalizedSoloOrdersPerWeek;

  const incrementalGmvPerWeek = netIncrementalOrdersPerWeek * inputs.averageOrderValue;
  const weeklyNetValue = incrementalGmvPerWeek * margin + deliveryCostSavedPerWeek;
  const breakEvenWeeks =
    weeklyNetValue > 0 ? Math.ceil(inputs.pilotSetupCost / weeklyNetValue) : 99;

  return {
    halfPlateOrdersPerWeek: Math.round(halfPlateOrdersPerWeek),
    deliveryCostSavedPerWeek: Math.round(deliveryCostSavedPerWeek),
    incrementalOrdersPerWeek: Math.round(incrementalOrdersPerWeek),
    netIncrementalOrdersPerWeek: Math.round(netIncrementalOrdersPerWeek),
    cannibalizedSoloOrdersPerWeek: Math.round(cannibalizedSoloOrdersPerWeek),
    incrementalGmvPerWeek: Math.round(incrementalGmvPerWeek),
    weeklyNetValue: Math.round(weeklyNetValue),
    breakEvenWeeks,
  };
}
