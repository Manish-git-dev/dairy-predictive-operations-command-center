// Domain service placeholder.
import KPISnapshot from "../models/KPISnapshot.js";

const average = (values) => {
  const usable = values.filter(
    (value) => value !== null && value !== undefined,
  );

  if (!usable.length) {
    return null;
  }

  return usable.reduce((sum, value) => sum + Number(value), 0) / usable.length;
};

const round = (value) => (value === null ? null : Number(value.toFixed(2)));

export const getCurrentKPIs = async (organisationId) => {
  return KPISnapshot.latest(organisationId);
};

export const getDashboardKPIs = async ({ organisationId }) => {
  const snapshot = await KPISnapshot.latest(organisationId);

  if (!snapshot) {
    return {
      collectionVolume: 0,
      fatPercentage: null,
      snfPercentage: null,
      rejectionRate: null,
      chillingTimeMinutes: null,
      plantYield: null,
      spoilageRate: null,
      deliverySlaPercentage: null,
      paymentAccuracyPercentage: null,
      snapshotTime: null,
    };
  }

  return {
    collectionVolume: Number(snapshot.collection_volume || 0),

    fatPercentage:
      snapshot.fat_percentage === null ? null : Number(snapshot.fat_percentage),

    snfPercentage:
      snapshot.snf_percentage === null ? null : Number(snapshot.snf_percentage),

    rejectionRate:
      snapshot.rejection_rate === null ? null : Number(snapshot.rejection_rate),

    chillingTimeMinutes:
      snapshot.chilling_time_minutes === null
        ? null
        : Number(snapshot.chilling_time_minutes),

    plantYield:
      snapshot.plant_yield === null ? null : Number(snapshot.plant_yield),

    spoilageRate:
      snapshot.spoilage_rate === null ? null : Number(snapshot.spoilage_rate),

    deliverySlaPercentage:
      snapshot.delivery_sla_percentage === null
        ? null
        : Number(snapshot.delivery_sla_percentage),

    paymentAccuracyPercentage:
      snapshot.payment_accuracy_percentage === null
        ? null
        : Number(snapshot.payment_accuracy_percentage),

    snapshotTime: snapshot.snapshot_time,
  };
};

export const getKPITrends = async ({ organisationId, from, to }) => {
  const endDate = to ? new Date(to) : new Date();

  const startDate = from
    ? new Date(from)
    : new Date(endDate.getTime() - 30 * 24 * 60 * 60 * 1000);

  return KPISnapshot.findRange(organisationId, startDate, endDate);
};

export const getCommandCentreSummary = async ({ organisationId }) => {
  const kpis = await getDashboardKPIs({
    organisationId,
  });

  return {
    organisationId,
    kpis,
    generatedAt: new Date().toISOString(),
  };
};

export const calculateKPISummary = (snapshots) => {
  if (!snapshots.length) {
    return {
      collectionVolume: 0,
      fatPercentage: null,
      snfPercentage: null,
      rejectionRate: null,
      chillingTimeMinutes: null,
      plantYield: null,
      spoilageRate: null,
      deliverySlaPercentage: null,
      paymentAccuracyPercentage: null,
    };
  }

  return {
    collectionVolume: round(
      snapshots.reduce(
        (sum, row) => sum + Number(row.collection_volume || 0),
        0,
      ),
    ),

    fatPercentage: round(average(snapshots.map((row) => row.fat_percentage))),

    snfPercentage: round(average(snapshots.map((row) => row.snf_percentage))),

    rejectionRate: round(average(snapshots.map((row) => row.rejection_rate))),

    chillingTimeMinutes: round(
      average(snapshots.map((row) => row.chilling_time_minutes)),
    ),

    plantYield: round(average(snapshots.map((row) => row.plant_yield))),

    spoilageRate: round(average(snapshots.map((row) => row.spoilage_rate))),

    deliverySlaPercentage: round(
      average(snapshots.map((row) => row.delivery_sla_percentage)),
    ),

    paymentAccuracyPercentage: round(
      average(snapshots.map((row) => row.payment_accuracy_percentage)),
    ),
  };
};

export const createKPISnapshot = async (data) => {
  return KPISnapshot.create(data);
};

export default {
  getCurrentKPIs,
  getDashboardKPIs,
  getKPITrends,
  getCommandCentreSummary,
  calculateKPISummary,
  createKPISnapshot,
};
