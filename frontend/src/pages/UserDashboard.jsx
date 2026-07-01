import { Award, CalendarDays, ChevronRight, Sparkles, Ticket, Trophy } from "lucide-react";
import { useEffect, useState } from "react";
import { useAppContext } from "../context/AppContext.jsx";
import Loading from "../components/Loading.jsx";
import MoviesCard from "../components/MoviesCard.jsx";

const UserDashboard = () => {
  const { axios, getToken, user } = useAppContext();
  const [dashboard, setDashboard] = useState(null);
  useEffect(() => {
    if (!user) return;
    const load = async () => {
      const { data } = await axios.get("/api/user/dashboard", { headers: { Authorization: `Bearer ${await getToken()}` } });
      if (data.success) setDashboard(data.dashboard);
    };
    load().catch(console.error);
  }, [axios, getToken, user]);
  if (!dashboard) return <Loading />;

  return <main className="min-h-screen px-6 md:px-16 lg:px-32 pt-32 pb-24"><div className="max-w-7xl mx-auto"><div className="rounded-3xl bg-gradient-to-br from-primary/25 via-violet-900/20 to-transparent border border-white/10 p-7 md:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6"><div><p className="text-primary text-sm tracking-widest uppercase">Your cinema profile</p><h1 className="text-4xl font-semibold mt-2">Welcome back, {dashboard.profile.name}</h1><div className="flex flex-wrap gap-2 mt-5">{dashboard.profile.badges.length ? dashboard.profile.badges.map((badge) => <span key={badge} className="px-3 py-1.5 rounded-full bg-white/10 text-sm flex gap-2"><Award className="w-4 text-yellow-400" />{badge}</span>) : <span className="text-gray-400">Book your first show to unlock badges.</span>}</div></div><div className="rounded-2xl bg-black/30 p-6 min-w-48"><Trophy className="text-yellow-400" /><p className="text-4xl font-bold mt-3">{dashboard.profile.loyaltyPoints}</p><p className="text-gray-400">Loyalty points</p></div></div><div className="grid md:grid-cols-3 gap-5 mt-8"><div className="dashboard-stat"><Ticket /><p>{dashboard.upcomingBookings.length}</p><span>Upcoming bookings</span></div><div className="dashboard-stat"><CalendarDays /><p>{dashboard.pastBookings.length}</p><span>Movies watched</span></div><div className="dashboard-stat"><Sparkles /><p>{dashboard.recommendations.length}</p><span>Fresh AI picks</span></div></div><section className="mt-14"><h2 className="text-2xl font-semibold">Upcoming bookings</h2>{dashboard.upcomingBookings.length ? <div className="grid md:grid-cols-2 gap-4 mt-5">{dashboard.upcomingBookings.slice(0,4).map((booking) => <div key={booking.id} className="p-5 rounded-2xl border border-white/10 bg-white/[0.03] flex justify-between"><div><p className="font-semibold">{booking.show.movie.title}</p><p className="text-sm text-gray-400 mt-1">{new Date(booking.show.showDateTime).toLocaleString()}</p><p className="text-sm text-primary mt-2">Seats {(booking.bookedSeats || []).join(", ")}</p></div><ChevronRight /></div>)}</div> : <div className="empty-panel">No upcoming tickets. Your next movie night starts in discovery.</div>}</section>{dashboard.recommendations.length > 0 && <section className="mt-14"><h2 className="text-2xl font-semibold mb-5">Picked for you</h2><div className="flex gap-6 overflow-x-auto no-scrollbar">{dashboard.recommendations.map((movie) => <div key={movie.id} className="shrink-0"><MoviesCard movie={movie} /></div>)}</div></section>}</div></main>;
};
export default UserDashboard;
