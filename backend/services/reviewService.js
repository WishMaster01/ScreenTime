const positiveWords = ["great", "excellent", "fun", "amazing", "beautiful", "strong", "love", "engaging"];
const negativeWords = ["bad", "boring", "slow", "weak", "poor", "waste", "confusing", "predictable"];
const toxicWords = ["idiot", "stupid", "hate", "trash"];

export const moderateReview = (content) => {
  const normalized = content.toLowerCase();
  const toxic = toxicWords.some((word) => normalized.includes(word));
  const repeated = /(.)\1{6,}/.test(normalized);
  const spam = /(https?:\/\/|www\.)/i.test(content) || repeated;
  return { toxic, spam, approved: !toxic && !spam };
};

export const summarizeReviews = (reviews) => {
  const visible = reviews.filter((review) => review.isVisible);
  const text = visible.map((review) => review.content.toLowerCase()).join(" ");
  const positive = positiveWords.filter((word) => text.includes(word));
  const negative = negativeWords.filter((word) => text.includes(word));
  const averageRating = visible.length ? visible.reduce((sum, review) => sum + review.rating, 0) / visible.length : 0;
  return {
    averageRating: Math.round(averageRating * 10) / 10,
    reviewCount: visible.length,
    positivePoints: positive.length ? positive.slice(0, 4) : ["Audience response is still developing"],
    negativePoints: negative.length ? negative.slice(0, 4) : ["Not enough recurring concerns yet"],
    bestAudience: averageRating >= 4 ? "Fans of the genre and group movie nights" : "Viewers curious about the premise",
    summary: visible.length ? `Audience sentiment is ${averageRating >= 4 ? "strongly positive" : averageRating >= 3 ? "mixed to positive" : "mixed"}, based on ${visible.length} review${visible.length === 1 ? "" : "s"}.` : "No audience reviews yet. Be the first to share a spoiler-free take.",
  };
};
