// ai-agent-extension.zip/ai-agent-extension/background.js

// 1. Import the runAgent function from the agent.js module.
import { runAgent } from './agent.js'; 

// 2. Listener for messages from popup.js
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  try {
    const query = msg.query || "";
    
    // Call the imported runAgent function
    const result = runAgent(query); 
    
    // Send the structured response back to popup.js
    sendResponse(result);
  } catch (err) {
    console.error("Agent error:", err);
    sendResponse({ error: String(err) });
  }
  
  // MUST return true to indicate you will call sendResponse asynchronously
  return true; 
});
