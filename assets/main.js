"use strict";

const observer = new MutationObserver(() => {
  const banner = document.getElementById("vdbanner");
  if (banner && banner.style.display !== "none") {
    banner.style.setProperty("display", "none", "important");
  }
});

observer.observe(document.documentElement, {
  childList: true,
  subtree: true,
  attributes: true,
  attributeFilter: ["style"],
});

// --- Intersection Observer ---
const observerOptions = { threshold: 0.15 };
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("active");
      revealObserver.unobserve(entry.target);
    }
  });
}, observerOptions);

window.addEventListener("DOMContentLoaded", () => {
  document
    .querySelectorAll(".reveal")
    .forEach((el) => revealObserver.observe(el));
});

// --- AI Consultant ---
const apiKey = "";
async function askGemini() {
  const query = document.getElementById("client-query").value;
  const btn = document.getElementById("ask-btn");
  const responseContainer = document.getElementById("ai-response-container");
  const loading = document.getElementById("ai-loading");
  const result = document.getElementById("ai-result");

  if (!query.trim()) return;

  btn.disabled = true;
  responseContainer.classList.remove("hidden");
  loading.classList.remove("hidden");
  result.innerText = "";

  const systemPrompt = `You are a Senior Software Engineer. Explain approach using skills (TS, Vue, Python, AI). 150 words max. English only.`;

  let retries = 0;
  async function makeRequest() {
    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: query }] }],
            systemInstruction: {
              parts: [{ text: systemPrompt }],
            },
          }),
        },
      );
      if (!response.ok) throw new Error("API Error");
      const data = await response.json();
      loading.classList.add("hidden");
      result.innerText =
        data.candidates?.[0]?.content?.parts?.[0]?.text || "No response.";
      btn.disabled = false;
    } catch (error) {
      if (retries < 5) {
        retries++;
        setTimeout(makeRequest, Math.pow(2, retries) * 1000);
      } else {
        loading.classList.add("hidden");
        result.innerText = "Connection failed.";
        btn.disabled = false;
      }
    }
  }
  makeRequest();
}
