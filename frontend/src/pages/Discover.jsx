import { Compass, Film } from "lucide-react";
import { Link } from "react-router-dom";
import RecommendationSection from "../components/RecommendationSection.jsx";
import MoviesCard from "../components/MoviesCard.jsx";
import Loading from "../components/Loading.jsx";
import { useAppContext } from "../context/AppContext.jsx";

const Discover = () => {
  const { shows, showsLoading } = useAppContext();

  return (
    <main className="min-h-screen pt-32 pb-20">
      <section className="px-6 md:px-16 lg:px-32 max-w-7xl mx-auto">
        <div className="rounded-3xl border border-white/10 bg-gradient-to-br from-violet-600/20 via-primary/10 to-transparent p-8 md:p-14">
          <Compass className="text-primary w-10 h-10" />
          <p className="text-primary uppercase tracking-[0.28em] text-sm mt-8">Discover</p>
          <h1 className="text-4xl md:text-6xl font-semibold max-w-3xl mt-4">Find the movie that fits your moment.</h1>
          <p className="text-gray-400 text-lg max-w-2xl mt-5">Explore personalized picks, audience favorites, weekend watches, and overlooked gems selected from available ScreenTime shows.</p>
        </div>

        <section className="mt-16">
          <h2 className="text-2xl font-semibold">Available now</h2>
          {showsLoading ? <div className="min-h-64"><Loading /></div> : shows.length ? <div className="flex gap-6 overflow-x-auto no-scrollbar mt-6 pb-3">{shows.map((movie) => <div key={movie.id} className="shrink-0"><MoviesCard movie={movie} /></div>)}</div> : <div className="mt-6 rounded-2xl border border-dashed border-white/15 p-8 text-center"><Film className="mx-auto text-primary" /><p className="text-gray-400 mt-3">Discovery recommendations will appear when upcoming shows are added.</p><Link to="/movies" className="inline-block text-primary mt-4">Check the movie catalog</Link></div>}
        </section>
      </section>
      <RecommendationSection />
    </main>
  );
};

export default Discover;
