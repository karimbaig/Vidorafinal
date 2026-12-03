import { PLAN_CATALOG, type PlanId } from "@/lib/vidora-store";

export function getPlanSummary(activePlanId: PlanId | null) {
  const plan = PLAN_CATALOG.find((item) => item.id === activePlanId);
  return {
    name: plan?.name ?? "Free",
    totalCredits: plan?.creditsMonthly ?? 0,
    remainingCredits: plan ? null : 0,
  };
}
