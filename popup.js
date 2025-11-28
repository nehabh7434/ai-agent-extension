document.getElementById("run").onclick = () => {
  const query = document.getElementById("query").value;
  if (!query) return;

  chrome.runtime.sendMessage({ query }, (response) => {
    if (chrome.runtime.lastError || !response || response.error) {
      document.getElementById("bestMatchText").innerText = "Error or no response.";
      document.getElementById("score").innerText = "Score: N/A";
      document.getElementById("source").innerText = "Source: N/A";
      document.getElementById("traceOutput").innerText =
        response?.error || chrome.runtime.lastError.message;
      return;
    }

    const best = response.best_match;

    document.getElementById("bestMatchText").innerText =
      best?.text || "No match";

    document.getElementById("score").innerText =
      "Score: " + (best?.score !== undefined ? best.score.toFixed(2) : "0.00");

    document.getElementById("source").innerText =
      "Source: " + (best?.source || "local");

    document.getElementById("traceOutput").innerText =
      JSON.stringify(response.trace, null, 2);
  });
};

document.getElementById("traceToggle").onclick = () => {
  const box = document.getElementById("traceContainer");
  box.style.display = box.style.display === "none" ? "block" : "none";
};
