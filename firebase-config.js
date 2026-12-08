// Paste your Firebase web app config here (Firebase console > Project settings > Your apps)
export const cfg = { apiKey: "YOUR_KEY", authDomain: "", projectId: "", appId: "" };
export const ready = cfg.apiKey !== "YOUR_KEY";
// Set to true only after you have deployed the Stripe functions (see README)
export const cardPayments = false;
export const FB = "https://www.gstatic.com/firebasejs/10.12.2/";
