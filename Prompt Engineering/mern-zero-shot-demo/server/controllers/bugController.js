// server/controllers/bugController.js
import { ai } from '../config/aiConfig.js';

export const classifyBugReport = async (req, res) => {
  try {
    const { bugDescription } = req.body;

    if (!bugDescription) {
      return res.status(400).json({ error: 'bugDescription is required' });
    }

    const prompt = `
[INSTRUCTION]
Analyze the bug report below and classify it into one of these categories:
- Critical Infrastructure
- UI/UX Bug
- Database Connection
- API Error

Also assign a priority score from 1 (Low) to 5 (Critical).

[INPUT DATA]
<bug_report>
${bugDescription}
</bug_report>

[OUTPUT FORMAT]
Respond ONLY in valid JSON format with keys: "category", "priorityScore", and "summary".
`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash-lite',
      contents: prompt,
    });

    res.status(200).json({
      success: true,
      analysis: response.text,
    });
  } catch (error) {
    console.error('Error classifying bug:', error);
    res.status(500).json({ error: error.message });
  }
};