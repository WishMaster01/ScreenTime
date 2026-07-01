import { Check, Copy, Users, Vote } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { useAppContext } from "../context/AppContext.jsx";

const WatchParty = () => {
  const { code } = useParams();
  const { axios, getToken, user } = useAppContext();
  const [plan, setPlan] = useState(null);
  const [category, setCategory] = useState("MOVIE");
  const [value, setValue] = useState("");
  const load = useCallback(() => axios.get(`/api/watch-parties/${code}`).then(({ data }) => data.success && setPlan(data.plan)), [axios, code]);
  useEffect(() => { load().catch(console.error); }, [load]);
  const auth = async () => ({ headers: { Authorization: `Bearer ${await getToken()}` } });
  if (!plan) return <main className="min-h-screen pt-40 text-center">Loading watch party…</main>;
  return <main className="min-h-screen px-6 pt-32 pb-20"><div className="max-w-3xl mx-auto"><p className="text-primary tracking-widest uppercase text-sm">Social movie planning</p><h1 className="text-4xl font-semibold mt-3">{plan.title}</h1><div className="flex flex-wrap gap-4 mt-6 text-gray-300"><span className="pill"><Users /> {plan.participants.length} members</span><span className="pill"><Vote /> {plan.votes.length} votes</span><span className="pill">{plan.status}</span></div><button onClick={() => { navigator.clipboard.writeText(location.href); toast.success("Invite link copied"); }} className="mt-6 flex gap-2 items-center px-4 py-2 border border-white/10 rounded-full"><Copy className="w-4" /> Copy invite link</button>{user && <div className="mt-10 grid sm:grid-cols-[1fr_2fr_auto] gap-3 p-5 rounded-2xl bg-white/[0.04] border border-white/10"><select value={category} onChange={(event) => setCategory(event.target.value)} className="field"><option>MOVIE</option><option>DATE</option><option>SHOWTIME</option><option>THEATRE</option></select><input value={value} onChange={(event) => setValue(event.target.value)} className="field" placeholder="Your choice" /><button onClick={async () => { await axios.post(`/api/watch-parties/${code}/join`, {}, await auth()); await axios.post(`/api/watch-parties/${code}/vote`, { category, value }, await auth()); setValue(""); await load(); toast.success("Vote saved"); }} className="px-5 rounded-xl bg-primary">Vote</button></div>}<div className="mt-8 space-y-3">{plan.votes.map((item) => <div key={item.id} className="p-4 rounded-xl border border-white/10 flex items-center justify-between"><div><p className="text-xs text-primary">{item.category}</p><p className="font-medium">{item.value}</p></div><Check className="text-emerald-400" /></div>)}</div></div></main>;
};
export default WatchParty;
