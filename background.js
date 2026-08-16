const MENU_ID = "summarize-selection";
const MODEL = "gpt-4o-mini";

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: MENU_ID,
    title: "Summarize",
    contexts: ["selection"]
  });
});

chrome.contextMenus.onClicked.addListener(async (info) => {
  if (info.menuItemId !== MENU_ID) return;

  const selectedText = (info.selectionText || "").trim();

  await chrome.storage.local.set({
    pendingSelection: selectedText,
    pendingStatus: "loading",
    pendingSummary: "",
    pendingError: ""
  });

  chrome.windows.create({
    url: chrome.runtime.getURL("popup.html"),
    type: "popup",
    width: 420,
    height: 340
  });

  if (!selectedText) {
    await chrome.storage.local.set({
      pendingStatus: "error",
      pendingError: "No text was selected."
    });
    return;
  }

  try {
    const summary = await summarizeText(selectedText);
    await chrome.storage.local.set({
      pendingStatus: "done",
      pendingSummary: summary
    });
  } catch (err) {
    await chrome.storage.local.set({
      pendingStatus: "error",
      pendingError: err.message || String(err)
    });
  }
});

async function summarizeText(text) {
  const { apiKey } = await chrome.storage.local.get("apiKey");
  if (!apiKey) {
    throw new Error(
      "No OpenAI API key set. Click the extension icon in the toolbar to add one."
    );
  }

  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: MODEL,
      messages: [
        {
          role: "system",
          content:
            "You summarize text in exactly three sentences. Be concise and clear. Respond with only the three-sentence summary and nothing else."
        },
        {
          role: "user",
          content: text
        }
      ],
      temperature: 0.3
    })
  });

  if (!response.ok) {
    const errBody = await response.text().catch(() => "");
    let message = `OpenAI API error (${response.status})`;
    try {
      const parsed = JSON.parse(errBody);
      if (parsed.error?.message) message = parsed.error.message;
    } catch {
      // ignore parse failure, use default message
    }
    throw new Error(message);
  }

  const data = await response.json();
  const summary = data.choices?.[0]?.message?.content?.trim();
  if (!summary) throw new Error("No summary was returned by the API.");
  return summary;
}
