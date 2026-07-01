import { Star } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useAppContext } from "../context/AppContext.jsx";

const ReviewPanel = ({ movieId }) => {
  const { axios, getToken, user } = useAppContext();
  const [data, setData] = useState({ reviews: [], summary: null });
  const [rating, setRating] = useState(5);
  const [content, setContent] = useState("");
  const load = useCallback(async () => { const response = await axios.get(`/api/reviews/${movieId}`); if (response.data.success) setData(response.data); }, [axios, movieId]);
  useEffect(() => { load().catch(console.error); }, [load]);

  const submit = async () => {
    if (!user) return toast.error("Sign in to review this movie");
    try {
      const response = await axios.post(`/api/reviews/${movieId}`, { rating, content }, { headers: { Authorization: `Bearer ${await getToken()}` } });
      toast.success(response.data.moderated ? "Review saved for moderation" : "Review published"); setContent(""); await load();
    } catch (error) { toast.error(error.response?.data?.message || "Could not save review"); }
  };

  return <section className="mt-20 rounded-3xl border border-white/10 bg-white/[0.03] p-6 md:p-8"><div className="grid md:grid-cols-2 gap-8"><div><p className="text-xs uppercase tracking-widest text-primary">AI audience pulse</p><h2 className="text-2xl font-semibold mt-2">{data.summary?.summary || "Audience insights"}</h2><p className="text-gray-400 mt-3">Best for: {data.summary?.bestAudience || "Early viewers"}</p><div className="flex gap-2 mt-4"><Star className="text-yellow-400 fill-yellow-400" /> <span>{data.summary?.averageRating || 0}/5 · {data.summary?.reviewCount || 0} reviews</span></div></div><div><div className="flex gap-1 mb-3">{[1,2,3,4,5].map((value) => <button key={value} onClick={() => setRating(value)}><Star className={`w-5 ${value <= rating ? "fill-primary text-primary" : "text-gray-600"}`} /></button>)}</div><textarea value={content} onChange={(event) => setContent(event.target.value)} placeholder="Share a spoiler-free review" className="w-full h-24 bg-black/30 border border-white/10 rounded-xl p-3 outline-none focus:border-primary" /><button onClick={submit} className="mt-3 px-5 py-2 rounded-full bg-primary text-sm">Publish review</button></div></div>{data.reviews.length > 0 && <div className="grid md:grid-cols-2 gap-3 mt-8">{data.reviews.slice(0,4).map((review) => <div key={review.id} className="p-4 rounded-xl bg-black/20"><p className="font-medium">{review.user.name} · {review.rating}/5</p><p className="text-sm text-gray-400 mt-2">{review.content}</p></div>)}</div>}</section>;
};

export default ReviewPanel;
