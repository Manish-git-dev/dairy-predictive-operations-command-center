// Domain service placeholder.
import ResourceCalendar from "../models/ResourceCalendar.js";
import CapacityPlan from "../models/CapacityPlan.js";

export const getResourceCalendar = async ({ organisationId, from, to }) => {
  return ResourceCalendar.findRange(organisationId, from, to);
};

export const getCapacityPlans = async ({ organisationId, from, to }) => {
  return CapacityPlan.findRange(organisationId, from, to);
};

export const calculateUtilisation = ({
  availableCapacity,
  plannedWorkload,
}) => {
  const capacity = Number(availableCapacity);

  const workload = Number(plannedWorkload);

  if (capacity <= 0) {
    return {
      utilisationPercentage: null,

      overloaded: workload > 0,
    };
  }

  const utilisation = (workload / capacity) * 100;

  return {
    utilisationPercentage: Number(utilisation.toFixed(2)),

    overloaded: workload > capacity,

    remainingCapacity: Number((capacity - workload).toFixed(2)),
  };
};

export const identifyCapacityRisks = (plans) => {
  return plans
    .map((plan) => ({
      ...plan,

      utilisation: calculateUtilisation({
        availableCapacity: plan.available_capacity,

        plannedWorkload: plan.planned_workload,
      }),
    }))
    .filter(
      (plan) =>
        plan.utilisation.overloaded ||
        plan.utilisation.utilisationPercentage >= 90,
    );
};

export const getResourceSummary = async ({ organisationId, from, to }) => {
  const endDate = to
    ? new Date(to)
    : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

  const startDate = from ? new Date(from) : new Date();

  const plans = await getCapacityPlans({
    organisationId,
    from: startDate,
    to: endDate,
  });

  const risks = identifyCapacityRisks(plans);

  const totalAvailableCapacity = plans.reduce(
    (sum, plan) => sum + Number(plan.available_capacity || 0),
    0,
  );

  const totalPlannedWorkload = plans.reduce(
    (sum, plan) => sum + Number(plan.planned_workload || 0),
    0,
  );

  return {
    totalPlans: plans.length,

    totalAvailableCapacity: Number(totalAvailableCapacity.toFixed(2)),

    totalPlannedWorkload: Number(totalPlannedWorkload.toFixed(2)),

    capacityRisks: risks.length,

    utilisation: calculateUtilisation({
      availableCapacity: totalAvailableCapacity,
      plannedWorkload: totalPlannedWorkload,
    }),
  };
};

export default {
  getResourceCalendar,
  getCapacityPlans,
  calculateUtilisation,
  identifyCapacityRisks,
  getResourceSummary,
};
