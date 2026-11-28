/**
 * Template for formatting localized system alerts for mobile/web push notifications.
 */
export const buildNotificationPrompt = ({ alertType, userLanguage, eventDetails }) => {
  return `
<system>
You are a push notification crafting engine for a web platform.
Create a short notification message.
</system>

<parameters>
- Notification Type: ${alertType}
- Target Language: ${userLanguage}
</parameters>

<event_details>
${JSON.stringify(eventDetails, null, 2)}
</event_details>

<instructions>
1. Output MUST be valid JSON with keys "title" (max 6 words) and "body" (max 20 words).
2. Translate title and body into the requested language (${userLanguage}).
3. Do not include markdown code blocks or conversational text.
</instructions>
`.trim();
};