/**
 * Computes a compatibility score (0-100) between two profiles.
 * @param {Object} profileA - User A's lifestyle profile
 * @param {Object} profileB - User B's lifestyle profile
 * @returns {Object} { score, breakdown }
 */
export function computeCompatibility(profileA, profileB) {
  const defaultBreakdown = {
    city: 0,
    budget: 0,
    sleepSchedule: 0,
    cleanliness: 0,
    foodPreference: 0,
    substances: 0,
    socializing: 0,
    noiseTolerance: 0,
  };

  if (!profileA || !profileB) {
    return { score: 0, breakdown: defaultBreakdown };
  }

  // 1. City Match (Weight 15)
  let cityScore = 0;
  const targetCityA = (profileA.targetCity || "").trim().toLowerCase();
  const targetCityB = (profileB.targetCity || "").trim().toLowerCase();
  if (targetCityA && targetCityB && targetCityA === targetCityB) {
    cityScore = 15;
  }

  // 2. Budget Overlap (Weight 15)
  let budgetScore = 0;
  const minA = Number(profileA.budgetMin || 0);
  const maxA = Number(profileA.budgetMax || 0);
  const minB = Number(profileB.budgetMin || 0);
  const maxB = Number(profileB.budgetMax || 0);

  if (maxA > 0 && maxB > 0) {
    const overlapMin = Math.max(minA, minB);
    const overlapMax = Math.min(maxA, maxB);
    if (overlapMin <= overlapMax) {
      budgetScore = 15;
    } else {
      const gap = overlapMin - overlapMax;
      budgetScore = Math.max(0, Math.round(15 * (1 - gap / 500)));
    }
  }

  // 3. Sleep Schedule (Weight 15)
  let sleepScore = 0;
  const sleepA = profileA.sleepSchedule;
  const sleepB = profileB.sleepSchedule;
  if (sleepA && sleepB) {
    if (sleepA === sleepB) {
      sleepScore = 15;
    } else if (sleepA === "flexible" || sleepB === "flexible") {
      sleepScore = 10;
    }
  }

  // 4. Cleanliness (Weight 15)
  let cleanlinessScore = 0;
  const cleanA = Number(profileA.cleanliness || 0);
  const cleanB = Number(profileB.cleanliness || 0);
  if (cleanA > 0 && cleanB > 0) {
    const diff = Math.abs(cleanA - cleanB);
    if (diff <= 1) {
      cleanlinessScore = 15;
    } else if (diff === 2) {
      cleanlinessScore = 10;
    } else if (diff === 3) {
      cleanlinessScore = 5;
    }
  }

  // 5. Food Preference (Weight 10)
  let foodScore = 0;
  const foodA = profileA.foodPreference;
  const foodB = profileB.foodPreference;
  if (foodA && foodB) {
    if (foodA === foodB) {
      foodScore = 10;
    } else if (foodA === "no_preference" || foodB === "no_preference") {
      foodScore = 6;
    }
  }

  // 6. Smoking / Drinking Combined (Weight 10)
  let substancesScore = 0;
  const getSubstanceScore = (valA, valB) => {
    if (!valA || !valB) return 0;
    if (valA === valB) return 5;
    if (valA === "occasionally" || valB === "occasionally") return 3;
    return 0; // Hard mismatch (yes vs no)
  };
  substancesScore += getSubstanceScore(profileA.smoking, profileB.smoking);
  substancesScore += getSubstanceScore(profileA.drinking, profileB.drinking);

  // 7. Socializing / Guests (Weight 10)
  let socializingScore = 0;
  const socialA = profileA.socializing;
  const socialB = profileB.socializing;
  if (socialA && socialB) {
    if (socialA === socialB) {
      socializingScore = 10;
    } else {
      const levels = { rarely: 1, sometimes: 2, often: 3 };
      const valA = levels[socialA] || 0;
      const valB = levels[socialB] || 0;
      if (Math.abs(valA - valB) === 1) {
        socializingScore = 5;
      }
    }
  }

  // 8. Noise Tolerance (Weight 10)
  let noiseScore = 0;
  const noiseA = profileA.noiseTolerance;
  const noiseB = profileB.noiseTolerance;
  if (noiseA && noiseB) {
    if (noiseA === noiseB) {
      noiseScore = 10;
    } else {
      const levels = { quiet: 1, moderate: 2, dont_mind: 3 };
      const valA = levels[noiseA] || 0;
      const valB = levels[noiseB] || 0;
      if (Math.abs(valA - valB) === 1) {
        noiseScore = 5;
      }
    }
  }

  const score = cityScore + budgetScore + sleepScore + cleanlinessScore + foodScore + substancesScore + socializingScore + noiseScore;
  const breakdown = {
    city: cityScore,
    budget: budgetScore,
    sleepSchedule: sleepScore,
    cleanliness: cleanlinessScore,
    foodPreference: foodScore,
    substances: substancesScore,
    socializing: socializingScore,
    noiseTolerance: noiseScore,
  };

  return { score, breakdown };
}

/**
 * Returns bucket label and styling classes for a given score.
 * @param {Number} score
 * @returns {Object} { label, color }
 */
export function matchLabel(score) {
  if (score >= 80) {
    return {
      label: "Great Match",
      color: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
    };
  } else if (score >= 60) {
    return {
      label: "Good Match",
      color: "bg-blue-500/10 text-blue-400 border-blue-500/20",
    };
  } else if (score >= 40) {
    return {
      label: "Fair Match",
      color: "bg-amber-500/10 text-amber-400 border-amber-500/20",
    };
  } else {
    return {
      label: "Low Match",
      color: "bg-rose-500/10 text-rose-400 border-rose-500/20",
    };
  }
}
