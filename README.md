Project Title

AI Agent with Semantic + Keyword Search (Chrome Extension)

Overview

This Chrome extension implements a lightweight AI Agent that processes user queries using semantic search, keyword search, rule-based planning, and fallback logic.
All computation runs locally in JavaScript without external APIs.
The popup UI displays the best match, score, source, and a detailed JSON trace.

How It Works
1. Planner

The planner analyzes the query and selects a tool:

If the query contains words like "semantic", "chrome", "javascript", or "keyword", it uses keyword search.

If the query is long, it uses semantic search.

Otherwise, hybrid mode is chosen.

If the score is below 0.75, fallback logic triggers the other tool.

2. Semantic Search

Converts sentences into bag-of-words vectors

Calculates cosine similarity

Returns the highest scoring match

3. Keyword Search

Counts keyword overlap between query and dataset sentences

Scores = matches / total query words

4. Fallback Logic

If the first tool returns a low confidence score, the agent automatically invokes the alternative tool.

5. Chrome Extension UI

The popup displays:

Best match sentence

Score

Source

JSON trace (toggle option)
The design uses a clean dark mode interface.

Project Structure
ai-agent-extension/
│
├── manifest.json
├── background.js
├── agent.js
├── data.js
├── popup.html
├── popup.js

File Descriptions
manifest.json

Defines extension metadata, popup window, and background service worker.

background.js

Handles communication between popup and agent.
Loads agent tools and dataset, executes the query, returns structured results.

agent.js

Contains:

Semantic search

Keyword search

Rule-based planner

Fallback logic

Execution pipeline

data.js

Local dataset containing sample sentences for the agent to retrieve from.

popup.html

HTML file containing the user interface and dark mode layout.

popup.js

Handles input, sends queries to the background script, and displays the best match, score, source, and trace output.

How to Run the Extension

Open Chrome and navigate to:
chrome://extensions

Enable Developer Mode.

Click "Load Unpacked".

Select the ai-agent-extension folder.

Open the extension popup.

Enter a query and click "Run".

View the best match and JSON trace.

Example Output

Query:
what is semantic search

Output:

Best Match: Semantic search finds meaning, not exact keywords.

Score: 0.50

Source: local

Trace includes planner decision, top scores, and fallback details.

What This Project Demonstrates

Chrome extension architecture

Local AI agent simulation

Semantic and keyword retrieval logic

Rule-based planning and fallback behavior

Event-driven messaging between popup and background

User interface design for agent results

Submission Instructions

Verify all required files are present.

Zip the entire project folder (not individual files).

Upload the ZIP file as your assignment submission.

Status

The project is complete, tested, and ready for submission.
