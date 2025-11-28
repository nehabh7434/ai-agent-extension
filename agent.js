import { DATA } from './data.js';
function embed(text) {
  const words = (text || "").toLowerCase().split(/\W+/).filter(Boolean);
  const vec = {};
  for (const w of words) vec[w] = (vec[w] || 0) + 1;
  return vec;
}

function cosine(a, b) {
  let dot = 0, na = 0, nb = 0;
  for (const k in a) {
    dot += (a[k] || 0) * (b[k] || 0);
    na += (a[k] || 0) ** 2;
  }
  for (const k in b) {
    nb += (b[k] || 0) ** 2;
  }
  if (na === 0 || nb === 0) return 0;
  return dot / (Math.sqrt(na) * Math.sqrt(nb));
}

function semanticSearch(query, dataset, topk = 3) {
  const qv = embed(query);
  const scores = dataset.map(t => ({
    text: t,
    score: Number(cosine(qv, embed(t)).toFixed(6)),
    source: "local"
  }));
  scores.sort((a, b) => b.score - a.score);
  return scores.slice(0, topk);
}

function keywordSearch(query, dataset, topk = 3) {
  const words = (query || "").toLowerCase().split(/\W+/).filter(Boolean);
  if (!words.length)
    return dataset.map(t => ({ text: t, score: 0, source: "local" })).slice(0, topk);

  const scores = dataset.map(t => {
    const text = t.toLowerCase();
    let count = 0;
    words.forEach(w => {
      if (text.includes(w)) count++;
    });

    return { text: t, score: count / words.length, source: "local" }; 
  });

  scores.sort((a, b) => b.score - a.score);
  return scores.slice(0, topk);
}

function planner(query) {
  const words = (query || "").trim().split(/\s+/).length;
  
  if (words > 5) return "semantic_search"; 
  
  if (/chrome|browser|javascript|semantic|keyword|learning/i.test(query)) 
    return "keyword_search";

  return "hybrid";
}

export function runAgent(query) { 
    const t0 = Date.now();
    const CONFIDENCE_THRESHOLD = 0.75; 

 
    const initialDecision = planner(query);
    let semanticResults = [];
    let keywordResults = [];
    let finalReasoning = `Planner initially chose: ${initialDecision}.`;
    let usedFallback = false;

    const getBestMatch = (semRes, keyRes) => {
        let bestSem = semRes[0] || { score: 0, text: "N/A" };
        let bestKey = keyRes[0] || { score: 0, text: "N/A" };

        if (semRes.length === 0 && keyRes.length === 0) {
            return { match: { text: "No results found.", score: 0.0, source: "local" }, tool: "none" };
        }
        if (bestSem.score >= bestKey.score) {
            return { match: bestSem, tool: 'semantic' };
        } else {
            return { match: bestKey, tool: 'keyword' };
        }
    };

    let initialBestResult;

    if (initialDecision === "semantic_search") {
        semanticResults = semanticSearch(query, DATA);
        initialBestResult = getBestMatch(semanticResults, []);
    } else if (initialDecision === "keyword_search") {
        keywordResults = keywordSearch(query, DATA);
        initialBestResult = getBestMatch([], keywordResults);
    } else if (initialDecision === "hybrid") {
        semanticResults = semanticSearch(query, DATA);
        keywordResults = keywordSearch(query, DATA);
        initialBestResult = getBestMatch(semanticResults, keywordResults);
    }

    if (initialBestResult.match.score < CONFIDENCE_THRESHOLD && initialDecision !== "hybrid") {
        finalReasoning += ` Initial score (${initialBestResult.match.score.toFixed(2)}) is below ${CONFIDENCE_THRESHOLD}. Triggering fallback.`;
        usedFallback = true;
        
      
        if (initialDecision === "semantic_search") {
            keywordResults = keywordSearch(query, DATA);
            finalReasoning += " Executed fallback: keyword_search.";
        } else if (initialDecision === "keyword_search") {
            semanticResults = semanticSearch(query, DATA);
            finalReasoning += " Executed fallback: semantic_search.";
        }
        
        initialBestResult = getBestMatch(semanticResults, keywordResults);
    } else {
        finalReasoning += ` Best score (${initialBestResult.match.score.toFixed(2)}) is sufficient (>= ${CONFIDENCE_THRESHOLD}). No fallback needed.`;
    }

    const best = initialBestResult.match;
    const t1 = Date.now();

    return {
        "planner_decision": initialDecision, 
        "used_fallback_tool": usedFallback, 
        "best_match": { 
            "text": best.text, 
            "score": Number(best.score.toFixed(4)), 
            "source": best.source 
        },
        "latency_ms": t1 - t0, 
        "trace": { 
            "reasoning": finalReasoning, 
            "semantic_top_k_scores": semanticResults.map(r => r.score), 
            "keyword_top_k_scores": keywordResults.map(r => r.score),
        }
    };
}