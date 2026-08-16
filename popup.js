const statusEl = document.getElementById("status");
const summaryEl = document.getElementById("summary");
const errorEl = document.getElementById("error");
const errorTextEl = document.getElementById("error-text");
const openOptionsBtn = document.getElementById("open-options");

function render() {
  chrome.storage.local.get(
    ["pendingStatus", "pendingSummary", "pendingError"],
    (data) => {
      statusEl.hidden = true;
      summaryEl.hidden = true;
      errorEl.hidden = true;

      if (data.pendingStatus === "loading") {
        statusEl.hidden = false;
      } else if (data.pendingStatus === "error") {
        errorEl.hidden = false;
        errorTextEl.textContent = data.pendingError || "Something went wrong.";
      } else if (data.pendingStatus === "done") {
        summaryEl.hidden = false;
        summaryEl.textContent = data.pendingSummary;
      }
    }
  );
}

openOptionsBtn.addEventListener("click", () => {
  chrome.runtime.openOptionsPage();
});

chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "local") render();
});

document.addEventListener("DOMContentLoaded", render);
