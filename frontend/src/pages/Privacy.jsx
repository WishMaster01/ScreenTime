const sections = [
  ["Information we collect", "We process account details supplied through Clerk, booking and seat selections, favorites, preferences, reviews, interactions, watch-party activity, and technical request information needed to operate and secure ScreenTime."],
  ["How information is used", "Information is used to provide bookings, personalize discovery, prevent seat conflicts, deliver notifications, improve reliability, calculate loyalty rewards, moderate reviews, and protect users and the platform."],
  ["Service providers", "ScreenTime relies on Clerk for authentication, Neon for PostgreSQL hosting, TMDB for movie metadata, Vercel for deployment, and optionally OpenRouter for AI responses. Each provider processes information under its own terms and privacy policy."],
  ["AI features", "Movie-assistant prompts may be sent to the configured AI provider when external AI is enabled. Do not include sensitive personal information in prompts. A local catalog-based fallback is used when the external provider is not configured."],
  ["Retention and security", "Data is retained only while needed for platform operation, legal obligations, dispute resolution, and security. Access controls, encrypted transport, validation, rate limiting, and transaction safeguards reduce risk, but no online service can guarantee absolute security."],
  ["Your choices", "You may update preferences, remove favorites, and request access, correction, or deletion of eligible personal information by contacting support. Some booking records may need to be retained for legal or financial obligations."],
];

const Privacy = () => (
  <main className="min-h-screen px-6 md:px-16 pt-36 pb-24">
    <article className="max-w-4xl mx-auto">
      <p className="text-primary uppercase tracking-[0.28em] text-sm">Legal</p>
      <h1 className="text-4xl md:text-5xl font-semibold mt-4">Privacy Policy</h1>
      <p className="text-gray-500 mt-3">Last updated: July 1, 2026</p>
      <p className="text-lg text-gray-300 leading-relaxed mt-8">This policy explains how ScreenTime handles information when you discover movies, reserve seats, interact with social features, or use AI-assisted functionality.</p>
      <div className="mt-12 space-y-10">
        {sections.map(([title, content], index) => <section key={title} className="grid md:grid-cols-[3rem_1fr] gap-4"><span className="text-primary font-semibold">{String(index + 1).padStart(2, "0")}</span><div><h2 className="text-xl font-semibold">{title}</h2><p className="text-gray-400 leading-relaxed mt-3">{content}</p></div></section>)}
      </div>
      <div className="mt-12 rounded-2xl border border-white/10 bg-white/[0.03] p-6"><h2 className="font-semibold">Privacy questions</h2><p className="text-gray-400 mt-2">Contact <a className="text-primary" href="mailto:privacy@screentime.app">privacy@screentime.app</a> for privacy-related requests.</p></div>
    </article>
  </main>
);

export default Privacy;
