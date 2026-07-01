import axios from "axios";

export const askMovieAssistant = async ({ message, movies, history = [] }) => {
  const catalog = movies.slice(0, 20).map((movie) => ({
    id: movie.id,
    title: movie.title,
    genres: movie.genres,
    language: movie.originalLanguage,
    rating: movie.voteAverage,
    shows: movie.shows.map((show) => ({ id: show.id, time: show.showDateTime, price: show.showPrice, city: show.city })),
  }));

  if (process.env.OPENROUTER_API_KEY && process.env.AI_MODEL) {
    const { data } = await axios.post(
      `${process.env.OPENROUTER_BASE_URL || "https://openrouter.ai/api/v1"}/chat/completions`,
      {
        model: process.env.AI_MODEL,
        messages: [
          { role: "system", content: `You are ScreenTime's concise movie concierge. Never invent availability. Use this catalog: ${JSON.stringify(catalog)}` },
          ...history.slice(-8),
          { role: "user", content: message },
        ],
      },
      { headers: { Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`, "Content-Type": "application/json" }, timeout: 20_000 },
    );
    return { answer: data.choices?.[0]?.message?.content || "I could not produce a recommendation.", provider: "openrouter" };
  }

  const words = message.toLowerCase();
  const matched = catalog.filter((movie) => {
    const searchable = `${movie.title} ${JSON.stringify(movie.genres)} ${movie.language}`.toLowerCase();
    return ["comedy", "family", "thriller", "action", "horror", "hindi", "english", "romantic"].some((term) => words.includes(term) && searchable.includes(term));
  });
  const picks = (matched.length ? matched : [...catalog].sort((a, b) => b.rating - a.rating)).slice(0, 3);
  return {
    answer: picks.length ? `My best available picks are ${picks.map((movie) => movie.title).join(", ")}. I ranked them using your request, ratings, and currently available shows.` : "There are no matching active shows right now. Try another date, genre, or city.",
    provider: "local",
    suggestions: picks,
  };
};
