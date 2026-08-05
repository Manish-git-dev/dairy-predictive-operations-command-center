// Domain service placeholder.
import Approval from "../models/Approval.js";
import Override from "../models/Override.js";
import AIRun from "../models/AIRun.js";

import { createAuditEvent } from "./auditService.js";

const VALID_DECISIONS = new Set(["APPROVED", "REJECTED"]);

export const reviewAIOutput = async ({
  organisationId,
  aiRunId,
  reviewerId,
  decision,
  reason,
}) => {
  if (!VALID_DECISIONS.has(decision)) {
    throw new Error("Decision must be APPROVED or REJECTED");
  }

  if (!reason || reason.trim().length < 3) {
    throw new Error("A review reason is required");
  }

  const aiRun = await AIRun.findById(aiRunId, organisationId);

  if (!aiRun) {
    throw new Error("AI run not found");
  }

  const approval = await Approval.create({
    organisationId,
    aiRunId,
    reviewerId,
    decision,
    reason,
  });

  await createAuditEvent({
    organisationId,

    userId: reviewerId,

    action: decision === "APPROVED" ? "AI_APPROVAL" : "AI_REJECTION",

    entityType: "AI_RUN",

    entityId: aiRunId,

    outcome: "SUCCESS",

    reason,

    metadata: {
      approvalId: approval.id,

      modelVersionId: aiRun.model_version_id,
    },
  });

  return approval;
};

export const overrideAIOutput = async ({
  organisationId,
  aiRunId,
  reviewerId,
  correctedValue,
  reason,
}) => {
  if (!reason) {
    throw new Error("Override reason is required");
  }

  const aiRun = await AIRun.findById(aiRunId, organisationId);

  if (!aiRun) {
    throw new Error("AI run not found");
  }

  const override = await Override.create({
    organisationId,

    aiRunId,

    overriddenBy: reviewerId,

    originalValue: aiRun.output,

    correctedValue,

    reason,
  });

  await createAuditEvent({
    organisationId,
    userId: reviewerId,

    action: "AI_OVERRIDE",

    entityType: "AI_RUN",

    entityId: aiRunId,

    previousValue: aiRun.output,

    newValue: correctedValue,

    reason,

    metadata: {
      overrideId: override.id,
    },
  });

  return override;
};

export default {
  reviewAIOutput,
  overrideAIOutput,
};
