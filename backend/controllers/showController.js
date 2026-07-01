import axios from "axios";
import https from "https";
import { prisma } from "../prisma.js";
import { serializeMovie, serializeShow } from "../lib/serialize.js";

const agent = new https.Agent({
  keepAlive: true,
  timeout: 10000,
});

// Create axios instance with better configuration
const tmdbAxios = axios.create({
  timeout: 15000,
  httpsAgent: agent,
  headers: {
    Accept: "application/json",
    "User-Agent": "ScreenTime-App/1.0",
  },
});

// Test endpoint to check authentication
export const testAuth = async (req, res) => {
  try {
    const auth = req.auth();
    res.json({
      success: true,
      message: "Authentication test successful",
      auth: auth
        ? {
            userId: auth.userId,
            sessionId: auth.sessionId,
          }
        : null,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Authentication test failed",
      error: error.message,
    });
  }
};

// API to get now playing movies from TMDB
export const getNowPlayingMovies = async (req, res) => {
  try {
    // Check if TMDB API key is available
    if (!process.env.TMDB_API_KEY) {
      console.error("TMDB_API_KEY is not set in environment variables");
      return res.status(500).json({
        success: false,
        message:
          "TMDB API key not configured. Please add TMDB_API_KEY to your .env file.",
      });
    }

    const { data } = await tmdbAxios.get(
      "https://api.themoviedb.org/3/movie/now_playing?language=en-US&page=1",
      {
        headers: {
          Authorization: `Bearer ${process.env.TMDB_API_KEY}`,
        },
      },
    );

    res.json({ success: true, movies: data.results });
  } catch (error) {
    console.error("Error fetching now playing movies:", error.message);

    // Handle specific error types
    if (error.code === "ECONNRESET" || error.code === "ETIMEDOUT") {
      return res.status(500).json({
        success: false,
        message:
          "Connection timeout. Please check your internet connection and try again.",
      });
    }

    if (error.response?.status === 401) {
      return res.status(500).json({
        success: false,
        message:
          "Invalid TMDB API key. Please check your TMDB_API_KEY in .env file.",
      });
    }

    res.status(500).json({
      success: false,
      message: "Error fetching movies from TMDB. Please try again later.",
    });
  }
};

// API to add a new show to the database
export const addShow = async (req, res) => {
  try {
    const { movieId, showsToSubmit, showPrice, city, theatre, screenFormat, language } = req.body;

    // Validate input
    if (
      !movieId ||
      !showsToSubmit ||
      !Array.isArray(showsToSubmit) ||
      showsToSubmit.length === 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid input: movieId and showsToSubmit array are required",
      });
    }

    if (!showPrice || showPrice <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid show price: must be a positive number",
      });
    }

    let movie = await prisma.movie.findUnique({ where: { id: movieId } });

    if (!movie) {
      // Fetch movie details and credits from TMDB API
      const [movieDetailsResponse, movieCreditsResponse] = await Promise.all([
        tmdbAxios.get(`https://api.themoviedb.org/3/movie/${movieId}`, {
          headers: {
            Authorization: `Bearer ${process.env.TMDB_API_KEY}`,
          },
        }),

        tmdbAxios.get(`https://api.themoviedb.org/3/movie/${movieId}/credits`, {
          headers: {
            Authorization: `Bearer ${process.env.TMDB_API_KEY}`,
          },
        }),
      ]);

      const movieApiData = movieDetailsResponse.data;
      const movieCreditsData = movieCreditsResponse.data;

      const movieDetails = {
        id: movieId,
        title: movieApiData.title,
        overview: movieApiData.overview,
        posterPath: movieApiData.poster_path,
        backdropPath: movieApiData.backdrop_path,
        genres: movieApiData.genres,
        casts: movieCreditsData.cast,
        releaseDate: movieApiData.release_date,
        originalLanguage: movieApiData.original_language,
        tagline: movieApiData.tagline || "",
        voteAverage: movieApiData.vote_average,
        runtime: movieApiData.runtime,
      };

      movie = await prisma.movie.create({ data: movieDetails });
    }

    // Create shows from the submitted data
    const showsToCreate = showsToSubmit.map((show) => {
      const dateTimeString = `${show.date}T${show.time}`;
      return {
        movieId,
        showDateTime: new Date(dateTimeString),
        showPrice,
        occupiedSeats: {},
        city: city || "Patna",
        theatre: theatre || "ScreenTime Cinema",
        screenFormat: screenFormat || "2D",
        language: language || movie.originalLanguage || "English",
      };
    });

    if (showsToCreate.length > 0) {
      await prisma.show.createMany({ data: showsToCreate });
    }

    res.json({ success: true, message: "Shows added successfully" });
  } catch (error) {
    console.error("Error adding shows:", error.message);

    // Handle specific error types
    if (error.code === "ECONNRESET" || error.code === "ETIMEDOUT") {
      return res.status(500).json({
        success: false,
        message:
          "Connection timeout. Please check your internet connection and try again.",
      });
    }

    if (error.response?.status === 401) {
      return res.status(500).json({
        success: false,
        message:
          "Invalid TMDB API key. Please check your TMDB_API_KEY in .env file.",
      });
    }

    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: "Validation error: " + error.message,
      });
    }

    res.status(500).json({
      success: false,
      message: "Error adding shows. Please try again later.",
    });
  }
};

// API to get all shows from the database
export const getShows = async (req, res) => {
  try {
    const shows = await prisma.show.findMany({
      include: { movie: true },
      orderBy: { showDateTime: "asc" },
    });

    const uniqueShows = shows.filter(
      (show, index, self) =>
        index === self.findIndex((item) => item.movieId === show.movieId),
    );

    res.json({ success: true, shows: uniqueShows.map(serializeShow) });
  } catch (error) {
    console.error("Error fetching shows:", error);
    res.status(500).json({ success: false, message: "Error fetching shows." });
  }
};

// API to get a single show from the database
export const getShow = async (req, res) => {
  try {
    const { movieId } = req.params;

    const shows = await prisma.show.findMany({
      where: {
        movieId,
        showDateTime: { gte: new Date() },
      },
    });

    const movie = await prisma.movie.findUnique({ where: { id: movieId } });
    if (!movie) {
      return res.status(404).json({ success: false, message: "Movie not found" });
    }
    const dateTime = {};

    shows.forEach((show) => {
      const date = show.showDateTime.toISOString().split("T")[0];

      if (!dateTime[date]) {
        dateTime[date] = [];
      }
      dateTime[date].push({ time: show.showDateTime, showId: show.id });
    });

    const show = { movie: serializeMovie(movie), dateTime };
    res.json({ success: true, show, ...show });
  } catch (error) {
    console.error("Axios error on Vercel:", error.message);
    res
      .status(500)
      .json({ success: false, message: "Error fetching movies from TMDB." });
  }
};
