import React from "react";
import MoviesCard from "../components/MoviesCard.jsx";
import BlurCircle from "../components/BlurCircle.jsx";
import Loading from "../components/Loading.jsx";
import { useAppContext } from "../context/AppContext.jsx";
import { Film, RefreshCw, WifiOff } from "lucide-react";

const Movies = () => {
  const { shows, showsLoading, showsError, fetchShows } = useAppContext();

  if (showsLoading) {
    return <Loading />;
  }

  if (showsError) {
    return (
      <main className="min-h-[80vh] px-6 pt-36 grid place-items-center">
        <div className="max-w-lg text-center rounded-3xl border border-red-400/20 bg-red-400/5 p-8 md:p-12">
          <WifiOff className="w-12 h-12 text-primary mx-auto" />
          <h1 className="text-2xl font-semibold mt-5">Movies are temporarily unavailable</h1>
          <p className="text-gray-400 mt-3">{showsError}</p>
          <button onClick={fetchShows} className="mt-7 inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 font-medium">
            <RefreshCw className="w-4 h-4" /> Try again
          </button>
        </div>
      </main>
    );
  }

  return shows.length > 0 ? (
    <div className="relative my-40 mb-60 px-6 md:px-16 lg:px-40 xl:px-44 overflow-hidden min-h-[80vh]">
      <BlurCircle top="150px" left="0px" />
      <BlurCircle bottom="50px" right="50px" />

      <h1 className="text-lg font-medium my-4">NOW SHOWING</h1>
      <div className="flex flex-wrap max-sm:justify-center gap-8">
        {shows.map((movie) => (
          <MoviesCard movie={movie} key={movie.id} />
        ))}
      </div>
    </div>
  ) : (
    <main className="min-h-[80vh] px-6 pt-36 grid place-items-center">
      <div className="max-w-lg text-center rounded-3xl border border-white/10 bg-white/[0.03] p-8 md:p-12">
        <Film className="w-12 h-12 text-primary mx-auto" />
        <h1 className="text-2xl font-semibold mt-5">No movies are showing right now</h1>
        <p className="text-gray-400 mt-3">New movies will appear here after an administrator creates upcoming showtimes.</p>
        <button onClick={fetchShows} className="mt-7 inline-flex items-center gap-2 rounded-full border border-white/15 px-6 py-3 font-medium hover:border-primary">
          <RefreshCw className="w-4 h-4" /> Check again
        </button>
      </div>
    </main>
  );
};

export default Movies;
