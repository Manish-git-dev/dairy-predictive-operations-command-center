// AI service placeholder.
import AIRun from "../../models/AIRun.js";
import { generateContent, isGeminiConfigured } from "./geminiService.js";

const deterministicExplanation = (aiRun) => {
  return {
    summary:
      aiRun.explanation ||
      "The result was generated from the supplied operational data.",

    confidence: aiRun.confidence,

    modelVersion: aiRun.model_version || null,

    inputSnapshot: aiRun.input_snapshot,

    output: aiRun.output,

    generatedBy: "SYSTEM",
  };
};

export const explainAIRun = async ({ aiRunId, organisationId }) => {
  const aiRun = await AIRun.findById(aiRunId, organisationId);

  if (!aiRun) {
    throw new Error("AI run was not found");
  }

  if (!isGeminiConfigured()) {
    return deterministicExplanation(aiRun);
  }

  const prompt = `
You are explaining an operational AI result for a dairy cooperative.

AI run type:
${aiRun.run_type}

Input snapshot:
${JSON.stringify(aiRun.input_snapshot)}

Output:
${JSON.stringify(aiRun.output)}

Confidence:
${aiRun.confidence}

Explain:
1. What the result means.
2. The strongest contributing factors.
3. Operational implications.
4. Important uncertainty.
5. What a human reviewer should verify.

Do not claim the AI result is guaranteed.
Do not approve or execute any business action.
`;

  const result = await generateContent({
    prompt,
    temperature: 0.1,
  });

  return {
    summary: result.text,
    confidence: aiRun.confidence,
    modelVersion: aiRun.model_version,
    generatedBy: result.provider,
  };
};

export const explainAnomaly = async (anomaly) => {
  if (!anomaly) {
    throw new Error("Anomaly object is required");
  }

  if (!isGeminiConfigured()) {
    return {
      summary: `Anomaly detected for metric '${anomaly.metric}' with observed value ${anomaly.observed_value ?? anomaly.observedValue} vs expected ${anomaly.expected_value ?? anomaly.expectedValue} (severity: ${anomaly.severity}).`,
      confidence: anomaly.confidence || 0.85,
      modelVersion: "ANOMALY_STATISTICAL_V1",
      generatedBy: "SYSTEM",
      contributingFactors: anomaly.contributing_factors || anomaly.contributingFactors || [],
    };
  }

  const prompt = `
Explain this dairy operation anomaly event:
Metric: ${anomaly.metric}
Observed Value: ${anomaly.observed_value ?? anomaly.observedValue}
Expected Value: ${anomaly.expected_value ?? anomaly.expectedValue}
Deviation: ${anomaly.deviation}
Severity: ${anomaly.severity}
Confidence: ${anomaly.confidence}

Provide operational implications and immediate mitigation steps.
`;

  const result = await generateContent({
    prompt,
    temperature: 0.1,
  });

  return {
    summary: result.text,
    confidence: anomaly.confidence || 0.85,
    modelVersion: "GEMINI_ANOMALY_EXPLAINER",
    generatedBy: result.provider,
  };
};

export const explainForecast = async (forecast) => {
  if (!forecast) {
    throw new Error("Forecast object is required");
  }

  if (!isGeminiConfigured()) {
    return {
      summary: `Forecast generated for type '${forecast.forecast_type || forecast.forecastType || "OPERATIONAL"}' with predicted target value ${forecast.predicted_value || forecast.predictedValue || "N/A"}.`,
      confidence: forecast.confidence || 0.8,
      modelVersion: "FORECAST_STATISTICAL_V1",
      generatedBy: "SYSTEM",
    };
  }

  const prompt = `
Explain this dairy operation forecast prediction:
Forecast Type: ${forecast.forecast_type || forecast.forecastType}
Predicted Value: ${forecast.predicted_value || forecast.predictedValue}
Bounds: [${forecast.lower_bound || forecast.lowerBound}, ${forecast.upper_bound || forecast.upperBound}]
Confidence: ${forecast.confidence}

Provide operational implications and recommended resource allocations.
`;

  const result = await generateContent({
    prompt,
    temperature: 0.1,
  });

  return {
    summary: result.text,
    confidence: forecast.confidence || 0.8,
    modelVersion: "GEMINI_FORECAST_EXPLAINER",
    generatedBy: result.provider,
  };
};

export default {
  explainAIRun,
  explainAnomaly,
  explainForecast,
};
