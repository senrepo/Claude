const input = document.getElementById("api-key");
const saveBtn = document.getElementById("save");
const savedMsg = document.getElementById("saved-msg");

chrome.storage.local.get("apiKey", (data) => {
  if (data.apiKey) input.value = data.apiKey;
});

saveBtn.addEventListener("click", () => {
  const apiKey = input.value.trim();
  chrome.storage.local.set({ apiKey }, () => {
    savedMsg.hidden = false;
    setTimeout(() => {
      savedMsg.hidden = true;
    }, 1500);
  });
});
