export const runCreativeMatch = (role, roster) => {
  if (!role || !roster) return [];

  // 1. EXTRACT ROLE CRITERIA (Capitalized Keys from Project Data)
  const targetGender = role["Gender"] || "";
  const targetAge = role["Age Range"] || "";
  const targetVoice = role["Voice Qualities"] || "";

  // SCORING WEIGHTS
  const WEIGHTS = {
    gender: 100,
    age: 50,
    voice: 30,
  };

  const matches = roster.map((actor) => {
    let score = 0;
    let reasons = [];

    // 2. GENDER CHECK
    // FIX: actor["gender"] (lowercase)
    const actorGender = (actor["gender"] || "").toLowerCase();
    const roleGender = (targetGender || "").toLowerCase();

    // Soften the check: if roleGender is empty, allow it.
    if (
      roleGender === "" ||
      roleGender === "any" ||
      actorGender === roleGender
    ) {
      score += WEIGHTS.gender;
    } else {
      return { ...actor, score: 0 }; // Dealbreaker
    }

    // 3. AGE MATCH
    // FIX: actor["age_range"] (snake_case)
    // We check if the actor's string (e.g. "20s, 30s") includes the target (e.g. "30s")
    const actorAge = (actor["age_range"] || "").toLowerCase();
    const roleAge = (targetAge || "").toLowerCase();

    if (actorAge.includes(roleAge)) {
      score += WEIGHTS.age;
      reasons.push("Age Match");
    }

    // 4. VOICE QUALITIES
    // FIX: actor["voice"] (lowercase)
    const actorVoice = (actor["voice"] || "").toLowerCase();
    const roleVoice = (targetVoice || "").toLowerCase();

    // Check if any part matches
    if (
      actorVoice &&
      roleVoice &&
      (actorVoice.includes(roleVoice) || roleVoice.includes(actorVoice))
    ) {
      score += WEIGHTS.voice;
      reasons.push("Voice Match");
    }

    // Calculate Percentage
    const maxScore = WEIGHTS.gender + WEIGHTS.age + WEIGHTS.voice;
    const percentage = Math.round((score / maxScore) * 100);

    return {
      name: actor["name"] || "Unknown", // FIX: lowercase 'name'
      status: actor["status"] || "Available", // FIX: lowercase 'status'
      score: percentage,
      reasons: reasons,
    };
  });

  return matches.filter((m) => m.score > 0).sort((a, b) => b.score - a.score);
};
