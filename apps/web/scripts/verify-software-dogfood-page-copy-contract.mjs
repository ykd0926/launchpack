const baseUrl = process.env.AI_COLD_START_BASE_URL || "http://localhost:3000";
const projectId = process.env.AI_COLD_START_DOGFOOD_PROJECT_ID || "ai";

const pages = [
  `/projects/${projectId}/sources`,
  `/projects/${projectId}/assets`,
  `/projects/${projectId}/export`,
];

const blockedVisiblePatterns = [
  /\bproduct materials\b/i,
  /\btruth model\b/i,
  /\blaunch distribution pack\b/i,
  /\blaunch pack\b/i,
  /\bpublishReceipt\b/i,
  /\bsubmitted\b/i,
];

function decodeHtmlEntities(value) {
  return String(value ?? "")
    .replaceAll("&gt;", ">")
    .replaceAll("&lt;", "<")
    .replaceAll("&amp;", "&")
    .replaceAll("&quot;", '"')
    .replaceAll("&#x27;", "'")
    .replaceAll("&#39;", "'");
}

function extractVisibleText(html) {
  return decodeHtmlEntities(
    html
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim(),
  );
}

function assertNotMatches(value, pattern, note) {
  if (pattern.test(value)) {
    throw new Error(`${note}: matched ${pattern}`);
  }
}

for (const page of pages) {
  const response = await fetch(`${baseUrl}${page}`);
  const html = await response.text();

  if (!response.ok) {
    throw new Error(`${page} returned ${response.status}: ${html.slice(0, 300)}`);
  }

  const visibleText = extractVisibleText(html);

  for (const pattern of blockedVisiblePatterns) {
    assertNotMatches(visibleText, pattern, `${page} visible text should be customer-facing`);
  }
}

console.log("software dogfood page copy contract verified");
