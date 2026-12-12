"use strict";

const examples = {
  clear: {
    title: "No report found in this example",
    guidance: "This sample did not return a theft report in the sources shown. Review the seller’s proof of ownership before deciding.",
    reference: "DEMO-PHONE-001",
    source: "Sample theft-report source: checked, no match",
  },
  flagged: {
    title: "Sample phone flagged as reported stolen",
    guidance: "Pause the trade-in and follow your shop’s procedures. The flag shown here is fictional.",
    reference: "DEMO-PHONE-002",
    source: "Sample theft-report source: matching report",
  },
  limited: {
    title: "Sample check incomplete",
    guidance: "One sample source is unavailable. Don’t treat this as a no-match result. Recheck before relying on it.",
    reference: "DEMO-PHONE-003",
    source: "Sample theft-report source: unavailable",
  },
};

const form = document.getElementById("demo-form");
const result = document.getElementById("result-body");

function node(tag, text, className) {
  const element = document.createElement(tag);
  if (text) element.textContent = text;
  if (className) element.className = className;
  return element;
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const key = new FormData(form).get("scenario");
  if (!Object.hasOwn(examples, key)) return;

  const sample = examples[key];
  const verdict = node("div", "", "verdict");
  verdict.dataset.case = key;
  verdict.append(node("strong", sample.title), node("p", sample.guidance));
  const record = node("dl", "", "record");
  for (const [label, value] of [
    ["Record type", "Simulated trade-in record"],
    ["Sample reference", sample.reference],
    ["Source status", sample.source],
    ["Demo run time", new Date().toLocaleString()],
  ]) {
    const row = node("div");
    row.append(node("dt", label), node("dd", value));
    record.append(row);
  }
  result.replaceChildren(verdict, record);
  if (window.matchMedia("(max-width: 670px)").matches) {
    document.getElementById("results").scrollIntoView({ block: "start" });
  }
});
