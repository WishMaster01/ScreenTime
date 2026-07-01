import { prisma } from "../prisma.js";

const genreNames = (movie) => (Array.isArray(movie.genres) ? movie.genres.map((genre) => String(genre.name || genre).toLowerCase()) : []);

export const getRecommendations = async (userId) => {
  const movies = await prisma.movie.findMany({
    where: { shows: { some: { showDateTime: { gte: new Date() } } } },
    include: { shows: { where: { showDateTime: { gte: new Date() } } }, reviews: true, interactions: true },
  });
  if (!movies.length) return { recommended: [], becauseYouWatched: [], trending: [], weekend: [], hiddenGems: [] };

  const [preference, bookings, interactions] = userId
    ? await Promise.all([
        prisma.userPreference.findUnique({ where: { userId } }),
        prisma.booking.findMany({ where: { userId }, include: { show: { include: { movie: true } } } }),
        prisma.userInteraction.findMany({ where: { userId }, orderBy: { createdAt: "desc" }, take: 100 }),
      ])
    : [null, [], []];

  const preferredGenres = new Set([...(preference?.likedGenres || []), ...bookings.flatMap((booking) => genreNames(booking.show.movie))].map((item) => String(item).toLowerCase()));
  const interacted = new Set(interactions.map((item) => item.movieId));
  const booked = new Set(bookings.map((item) => item.show.movieId));

  const ranked = movies.map((movie) => {
    const genres = genreNames(movie);
    const genreAffinity = genres.filter((genre) => preferredGenres.has(genre)).length * 18;
    const activity = movie.interactions.length * 2 + movie.reviews.length * 3;
    const rating = movie.voteAverage * 5;
    const freshness = Math.max(0, 12 - (Date.now() - new Date(movie.createdAt)) / 86_400_000);
    const personal = interacted.has(movie.id) ? 8 : 0;
    return { movie, score: genreAffinity + activity + rating + freshness + personal, activity };
  }).sort((a, b) => b.score - a.score);

  const strip = (items) => items.slice(0, 8).map(({ movie, score }) => ({ ...movie, recommendationScore: Math.round(score) }));
  return {
    recommended: strip(ranked.filter(({ movie }) => !booked.has(movie.id))),
    becauseYouWatched: strip(ranked.filter(({ movie }) => genreNames(movie).some((genre) => preferredGenres.has(genre)))),
    trending: strip([...ranked].sort((a, b) => b.activity - a.activity || b.movie.voteAverage - a.movie.voteAverage)),
    weekend: strip(ranked.filter(({ movie }) => movie.runtime <= 150)),
    hiddenGems: strip(ranked.filter(({ movie }) => movie.voteAverage >= 7 && movie.interactions.length < 10)),
  };
};
