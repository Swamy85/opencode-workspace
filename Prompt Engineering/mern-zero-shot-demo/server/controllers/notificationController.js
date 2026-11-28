import { GoogleGenAI } from '@google/genai';
import { buildNotificationPrompt } from '../templates/notificationTemplates.js';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

/**
 * Generates dynamic system push notifications using parameterized prompt templates.
 * @route POST /api/notifications/generate
 */
export const generateNotification = async (req, res) => {
  try {
    const { alertType, userLanguage = 'English', eventDetails } = req.body;

    if (!alertType || !eventDetails) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: alertType and eventDetails are required.',
      });
    }

    // Compile template with dynamic runtime data
    const compiledPrompt = buildNotificationPrompt({
      alertType,
      userLanguage,
      eventDetails,
    });

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: compiledPrompt,
      config: {
        temperature: 0.3,
      },
    });

    const rawOutput = response.text.trim();
    const cleanJson = rawOutput.replace(/```json|```/g, '').trim();
    const notificationPayload = JSON.parse(cleanJson);

    return res.status(200).json({
      success: true,
      data: notificationPayload,
    });

  } catch (error) {
    console.error('Notification Generation Error:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to generate push notification.',
      details: error.message,
    });
  }
};