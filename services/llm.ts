import { Message } from '../types';

interface OpenRouterResponse {
  id: string;
  choices: {
    message: {
      content: string;
      role: string;
    };
    finish_reason: string;
  }[];
}

export const sendMessageToOpenRouter = async (
  messages: Message[],
  apiKey: string,
  model: string
): Promise<string> => {
  if (!apiKey) {
    throw new Error("API Key is missing. Please check your settings.");
  }

  // Format messages for OpenAI/OpenRouter format
  const apiMessages = messages.map(m => ({
    role: m.role,
    content: m.content
  }));

  try {
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        // Optional headers for OpenRouter rankings
        "HTTP-Referer": window.location.origin, 
        "X-Title": "Universal AI Chat",
      },
      body: JSON.stringify({
        model: model,
        messages: apiMessages,
      })
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error?.message || `API Error: ${response.statusText}`);
    }

    const data: OpenRouterResponse = await response.json();
    return data.choices[0]?.message?.content || "";
  } catch (error) {
    console.error("LLM Service Error:", error);
    throw error;
  }
};