export const serializeMovie = (movie) => {
  if (!movie) return null;

  return {
    id: movie.id,
    _id: movie.id,
    title: movie.title,
    overview: movie.overview,
    poster_path: movie.posterPath,
    backdrop_path: movie.backdropPath,
    release_date: movie.releaseDate,
    original_language: movie.originalLanguage,
    tagline: movie.tagline,
    genres: movie.genres,
    casts: movie.casts,
    vote_average: movie.voteAverage,
    runtime: movie.runtime,
    age_rating: movie.ageRating || "UA",
    trailer_url: movie.trailerUrl || null,
    crew: movie.crew || [],
    mood_tags: movie.moodTags || [],
    subtitles: movie.subtitles || ["English"],
    createdAt: movie.createdAt,
    updatedAt: movie.updatedAt,
  };
};

export const serializeShow = (show) => {
  if (!show) return null;

  return {
    ...show,
    id: show.id,
    _id: show.id,
    movie: show.movie ? serializeMovie(show.movie) : null,
    showDateTime: show.showDateTime,
    showPrice: show.showPrice,
    occupiedSeats: show.occupiedSeats || {},
  };
};

export const serializeBooking = (booking) => {
  if (!booking) return null;

  return {
    ...booking,
    id: booking.id,
    _id: booking.id,
    user: booking.user || null,
    show: booking.show ? serializeShow(booking.show) : null,
    bookedSeats: booking.bookedSeats || [],
  };
};
