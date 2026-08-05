// AI service placeholder.
import { generateJSON, isGeminiConfigured } from "./geminiService.js";

const deterministicRecommendation = ({ riskLevel, workflowType }) => {
  if (riskLevel === "CRITICAL") {
    return {
      priority: "URGENT",
      recommendation:
        "Immediately review the affected operation and assign a manager for manual intervention.",
      requiresApproval: true,
    };
  }

  if (riskLevel === "HIGH") {
    return {
      priority: "HIGH",
      recommendation:
        "Investigate the affected workflow and assign a responsible owner.",
      requiresApproval: true,
    };
  }

  return {
    priority: "MEDIUM",
    recommendation: `Continue monitoring the ${workflowType} workflow and verify the next operational checkpoint.`,
    requiresApproval: false,
  };
};

export const generateRecommendation = async ({
  workflowType,
  riskLevel,
  anomaly,
  context = {},
}) => {
  if (!isGeminiConfigured()) {
    return deterministicRecommendation({
      riskLevel,
      workflowType,
    });
  }

  const result = await generateJSON({
    prompt: `
You are an advisory AI for dairy operations.

Workflow:
${workflowType}

Risk level:
${riskLevel}

Anomaly:
${JSON.stringify(anomaly)}

Operational context:
${JSON.stringify(context)}

Return JSON containing:
{
  "priority": "LOW|MEDIUM|HIGH|URGENT",
  "recommendation": "short recommendation",
  "reason": "why",
  "requiresApproval": true
}

Any recommendation involving payments, inventory changes,
task closure, reassignment, or other material operational
changes MUST require human approval.
`,
  });

  return result.data;
};

export default {
  generateRecommendation,
};
