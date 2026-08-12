const { GoogleGenerativeAI } = require('@google/generative-ai');
const config = require('../config/env');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const analytics = require('../services/analyticsService');

const generateInsights = asyncHandler(async (req, res) => {
  const { chartTitle, chartType = 'bar', data } = req.body;

  if (!chartTitle || typeof chartTitle !== 'string' || !chartTitle.trim()) {
    throw new ApiError(400, 'Chart title is required');
  }

  if (!Array.isArray(data) || data.length === 0) {
    throw new ApiError(400, 'Chart data must be a non-empty array');
  }

  if (data.length > 50) {
    throw new ApiError(400, 'Chart data payload exceeds limit of 50 data items');
  }

  const apiKey = config.geminiApiKey;
  if (!apiKey) {
    return res.status(500).json({
      success: false,
      message: 'AI service is currently unconfigured',
    });
  }

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    const systemInstruction = `You are a chart analysis assistant. Analyze only the data provided by the user. Do not invent facts or values. Identify important trends, comparisons, highest and lowest values, and meaningful observations.
Return ONLY valid JSON matching this schema:
{
  "summary": "Concise overview of the chart data",
  "insights": ["Key observation 1", "Key observation 2", "Key observation 3"],
  "recommendation": "Concise actionable recommendation based on the data"
}
Do not return Markdown formatting. Do not wrap the JSON in code fences.`;

    const userPrompt = `${systemInstruction}\n\nChart Title: "${chartTitle}"\nChart Type: "${chartType}"\nData: ${JSON.stringify(
      data
    )}`;

    const result = await model.generateContent(userPrompt);
    const responseText = result.response.text();

    // Clean potential markdown wrapping if returned by model
    const cleanedText = responseText.replace(/```json/g, '').replace(/```/g, '').trim();

    let parsed;
    try {
      parsed = JSON.parse(cleanedText);
    } catch {
      console.error('[AI Error] Malformed JSON returned by Gemini AI');
      return res.status(500).json({
        success: false,
        message: 'AI response could not be processed',
      });
    }

    const summary = parsed.summary || 'Summary unavailable.';
    const insights = Array.isArray(parsed.insights) ? parsed.insights : [parsed.summary || 'Insights unavailable.'];
    const recommendation = parsed.recommendation || 'No recommendation available.';

    analytics.logEvent('AIInsightsGenerated', { chartTitle, chartType, userId: req.user?._id });

    return res.json({
      success: true,
      data: {
        summary,
        insights,
        recommendation,
      },
    });
  } catch (err) {
    console.error('[AI SDK Error]', err.message);
    return res.status(500).json({
      success: false,
      message: 'AI response could not be processed',
    });
  }
});

module.exports = { generateInsights };
