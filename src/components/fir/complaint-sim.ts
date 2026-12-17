// Simulated speech-to-text, translation and summary for the demo. No real AI or audio processing.
export const SIM_SPEECH: Record<string, string> = {
  English: "Yesterday evening around seven, I parked my scooter outside the vegetable market. When I came back after half an hour it was gone. I asked the shopkeepers but nobody saw anything.",
  Marathi: "काल संध्याकाळी सातच्या सुमारास मी भाजी मंडईबाहेर माझी स्कूटर लावली होती. अर्ध्या तासाने परत आलो तेव्हा ती नव्हती. दुकानदारांना विचारले पण कोणी काही पाहिले नाही.",
  Hindi: "कल शाम करीब सात बजे मैंने सब्ज़ी मंडी के बाहर अपनी स्कूटर खड़ी की थी। आधे घंटे बाद लौटा तो वह गायब थी। दुकानदारों से पूछा पर किसी ने कुछ नहीं देखा।",
};
export const SIM_TRANSLATION_EN = SIM_SPEECH["English"] ?? "";

export function simulateTranscript(language: string): string {
  return SIM_SPEECH[language] ?? `(${language} transcript — simulated for demo) ${SIM_TRANSLATION_EN}`;
}

export function simulateTranslate(text: string, from: string, to: string): string {
  if (!text.trim() || from === to) return "";
  if (Object.values(SIM_SPEECH).includes(text.trim())) {
    if (to === "English") return SIM_TRANSLATION_EN;
    return SIM_SPEECH[to] ?? `[Simulated ${to} translation] ${SIM_TRANSLATION_EN}`;
  }
  return `[Simulated translation ${from} → ${to}] ${text.trim()}`;
}

export function simulateSummary(text: string, incidentType: string, location: string, date: string): string {
  const first = text.trim().split(/(?<=[.!?।])\s+/).slice(0, 2).join(" ");
  return `Informant reports ${incidentType || "an incident"}${location ? ` at ${location}` : ""}${date ? ` on ${date}` : ""}. Key points: ${first || "—"} (AI-assisted draft summary; to be verified by the officer.)`;
}
