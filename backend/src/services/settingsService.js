import Configuration from "../models/Configuration.js";

const mapConfiguration = (row) => ({
  id: row.id,
  key: row.config_key,
  value: row.config_value,
  updatedBy: row.updated_by,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});

export const getSettings = async ({ organisationId }) => {
  const rows = await Configuration.findAll(organisationId);

  return rows.map(mapConfiguration);
};

export const getSettingByKey = async ({ organisationId, key }) => {
  const row = await Configuration.findByKey(organisationId, key);

  return row ? mapConfiguration(row) : null;
};

export const updateSetting = async ({
  organisationId,
  key,
  value,
  updatedBy,
}) => {
  const row = await Configuration.upsert(organisationId, key, value, updatedBy);

  return mapConfiguration(row);
};

export const getAISettings = async ({ organisationId }) => {
  const rows = await Configuration.findAll(organisationId);

  const configurations = Object.fromEntries(
    rows.map((row) => [row.config_key, row.config_value]),
  );

  return {
    configurations,

    environment: {
      aiServiceConfigured: Boolean(process.env.AI_SERVICE_URL),

      modelProviderConfigured: Boolean(process.env.AI_MODEL_PROVIDER),
    },
  };
};

export default {
  getSettings,
  getSettingByKey,
  updateSetting,
  getAISettings,
};
