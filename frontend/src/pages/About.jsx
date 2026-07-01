import { Bot, ShieldCheck, Sparkles, TicketCheck, Users } from "lucide-react";
import { Link } from "react-router-dom";
import { createElement } from "react";

const values = [
  { icon: Sparkles, title: "Personal discovery", text: "Recommendations adapt to genres, ratings, bookings, and the way you explore movies." },
  { icon: TicketCheck, title: "Confident booking", text: "Live availability, smart seat suggestions, and transparent pricing simplify every booking." },
  { icon: Users, title: "Cinema together", text: "Watch parties and voting help groups agree on the movie, date, and showtime." },
  { icon: ShieldCheck, title: "Built responsibly", text: "Protected accounts, role-based administration, validated inputs, and conflict-safe reservations." },
];

const About = () => (
  <main className="min-h-screen px-6 md:px-16 lg:px-32 pt-36 pb-24">
    <section className="max-w-6xl mx-auto">
      <p className="text-primary uppercase tracking-[0.28em] text-sm">About ScreenTime</p>
      <div className="grid lg:grid-cols-[1.25fr_0.75fr] gap-10 items-end mt-5">
        <h1 className="text-4xl md:text-6xl font-semibold leading-tight">Movie nights should begin with excitement, not friction.</h1>
        <p className="text-gray-400 text-lg leading-relaxed">ScreenTime brings discovery, planning, and booking into one cinematic experience. It combines useful intelligence with a clear interface so every audience can find the right story and the right seat.</p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-16">
        {values.map((item) => (
          <article key={item.title} className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
            {createElement(item.icon, { className: "text-primary" })}
            <h2 className="text-lg font-semibold mt-5">{item.title}</h2>
            <p className="text-sm leading-relaxed text-gray-400 mt-2">{item.text}</p>
          </article>
        ))}
      </div>

      <section className="mt-16 rounded-3xl border border-primary/20 bg-gradient-to-br from-primary/15 to-violet-600/5 p-8 md:p-12 flex flex-col md:flex-row gap-8 md:items-center md:justify-between">
        <div><Bot className="text-primary" /><h2 className="text-3xl font-semibold mt-4">Meet your movie concierge</h2><p className="text-gray-400 mt-2 max-w-2xl">Ask for a mood, language, budget, audience, or preferred time and ScreenTime will work from currently available movies.</p></div>
        <Link to="/discover" className="shrink-0 rounded-full bg-primary px-7 py-3 text-center font-medium">Start discovering</Link>
      </section>
    </section>
  </main>
);

export default About;
