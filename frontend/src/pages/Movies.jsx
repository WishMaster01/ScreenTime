import React from "react";
import MoviesCard from "../components/MoviesCard.jsx";
import BlurCircle from "../components/BlurCircle.jsx";
import Loading from "../components/Loading.jsx";
import { useAppContext } from "../context/AppContext.jsx";

const Movies = () => {
  const { shows } = useAppContext();
  const loading = shows.length === 0;

  if (loading) {
    return <Loading />;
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
    <div className="flex flex-col items-center justify-center h-screen">
      <h1 className="text-3xl font-bold text-center">NO MOVIES AVAILABLE!!</h1>
    </div>
  );
};

export default Movies;
