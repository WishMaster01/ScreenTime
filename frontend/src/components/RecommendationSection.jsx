import { useEffect, useState } from "react";
import MoviesCard from "./MoviesCard.jsx";
import { useAppContext } from "../context/AppContext.jsx";

const labels = {
  recommended: "Recommended for You",
  becauseYouWatched: "Because You Watched",
  trending: "Trending Near You",
  weekend: "Best for the Weekend",
  hiddenGems: "Hidden Gems",
};

const RecommendationSection = () => {
  const { axios, getToken, user } = useAppContext();
  const [sections, setSections] = useState({});

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const token = user ? await getToken() : null;
        const { data } = await axios.get("/api/platform/recommendations", { headers: token ? { Authorization: `Bearer ${token}` } : {} });
        if (active && data.success) setSections(data.sections);
      } catch (error) {
        console.error("Recommendation load failed", error);
      }
    };
    load();
    return () => { active = false; };
  }, [axios, getToken, user]);

  return (
    <section className="px-6 md:px-16 lg:px-24 xl:px-44 py-20 space-y-16">
      {Object.entries(labels).map(([key, label]) => sections[key]?.length > 0 && (
        <div key={key}>
          <div className="flex items-end justify-between mb-7">
            <div><p className="text-xs uppercase tracking-[0.25em] text-primary">ScreenTime Intelligence</p><h2 className="text-2xl font-semibold mt-2">{label}</h2></div>
            <span className="text-xs text-gray-500">Personalized in real time</span>
          </div>
          <div className="flex gap-6 overflow-x-auto no-scrollbar pb-3">{sections[key].map((movie) => <div className="shrink-0" key={movie.id}><MoviesCard movie={movie} /></div>)}</div>
        </div>
      ))}
    </section>
  );
};

export default RecommendationSection;
