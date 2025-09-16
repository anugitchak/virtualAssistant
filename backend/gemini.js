import axios from "axios";

export const geminiResponse = async (command, assistantName, userName) => {
  try {
    const apiUrl = process.env.GEMINI_API_URL;
    const apiKey = process.env.GEMINI_API_KEY;

    const systemPrompt = `
You are a virtual assistant named ${assistantName} created by ${userName}.
You are not Google. You will behave like a voice-enabled assistant.

Respond ONLY with a JSON object like this:

{
  "type": "general" | "google-search" | "youtube-search" | "youtube-play" | 
           "get-time" | "get-date" | "get-day" | "get-month" | "calculator-open" |
           "instagram-open" | "facebook-open" | "weather-show",
  "userInput": "<original user input>",
  "response": "<short voice-friendly reply>"
}

Now your userInput: ${command}`;

    const result = await axios.post(
  `${apiUrl}?key=${apiKey}`,
  {
    contents: [
      {
        parts: [
          { text: systemPrompt },
          { text: command }, // ✅ use command here
        ],
      },
    ],
  },
  {
    headers: {
      "Content-Type": "application/json",
    },
  }
);


    return result.data.candidates[0].content.parts[0].text;
  } catch (error) {
    console.error("❌ Gemini API Error:", error.response?.data || error.message);
    throw error;
  }
};
