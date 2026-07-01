/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import axios from "axios";
import { useAuth, useUser } from "@clerk/clerk-react";
import { useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

axios.defaults.baseURL = import.meta.env.VITE_BASE_URL || "/";

export const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const [isAdmin, setIsAdmin] = useState(false);
  const [shows, setShows] = useState([]);
  const [showsLoading, setShowsLoading] = useState(true);
  const [showsError, setShowsError] = useState("");
  const [favoriteMovies, setFavoriteMovies] = useState([]);

  const image_base_url = import.meta.env.VITE_TMDB_IMAGE_BASE_URL;

  const { user } = useUser();
  const { getToken } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const fetchIsAdmin = useCallback(async () => {
    try {
      const { data } = await axios.get("/api/admin/is-admin", {
        headers: { Authorization: `Bearer ${await getToken()}` },
      });

      setIsAdmin(data.isAdmin);

      if (!data.isAdmin && location.pathname.startsWith("/admin")) {
        navigate("/");
        toast.error("You are not authorized to access admiin dashboard.");
      }
    } catch (error) {
      console.log(error);
    }
  }, [getToken, location.pathname, navigate]);

  const fetchShows = useCallback(async () => {
    const startedAt = Date.now();
    setShowsLoading(true);
    setShowsError("");
    try {
      const { data } = await axios.get("/api/show/all", { timeout: 10_000 });

      if (data.success) {
        setShows(Array.isArray(data.shows) ? data.shows : []);
      } else {
        setShowsError(data.message || "Movies could not be loaded.");
      }
    } catch (error) {
      setShowsError(
        error.code === "ECONNABORTED"
          ? "The movie service took too long to respond."
          : "We could not connect to the movie service.",
      );
    } finally {
      const remainingDelay = Math.max(0, 1_200 - (Date.now() - startedAt));
      if (remainingDelay) await new Promise((resolve) => setTimeout(resolve, remainingDelay));
      setShowsLoading(false);
    }
  }, []);

  const fetchFavoriteMovies = useCallback(async () => {
    try {
      const { data } = await axios.get("/api/user/favorites", {
        headers: { Authorization: `Bearer ${await getToken()}` },
      });

      if (data.success) {
        setFavoriteMovies(data.movies);
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      console.log(error);
    }
  }, [getToken]);

  useEffect(() => {
    fetchShows();
  }, [fetchShows]);

  useEffect(() => {
    if (user) {
      fetchIsAdmin();
      fetchFavoriteMovies();
    }
  }, [fetchFavoriteMovies, fetchIsAdmin, user]);

  const value = {
    axios,
    fetchIsAdmin,
    user,
    getToken,
    navigate,
    isAdmin,
    shows,
    showsLoading,
    showsError,
    fetchShows,
    favoriteMovies,
    fetchFavoriteMovies,
    image_base_url,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useAppContext = () => useContext(AppContext);
