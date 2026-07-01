import { Link } from "react-router-dom";
import { assets } from "../assets/assets.js";

const SiteFooter = () => (
  <footer className="mt-28 border-t border-white/10 bg-black/20 px-6 md:px-16 lg:px-32">
    <div className="max-w-7xl mx-auto grid gap-10 py-14 md:grid-cols-[1.5fr_1fr_1fr]">
      <div className="max-w-md">
        <img src={assets.screenTime} alt="ScreenTime" className="w-36" />
        <p className="mt-5 text-sm leading-relaxed text-gray-400">Discover movies, compare showtimes, choose smarter seats, and plan cinema nights with friends—all in one cinematic platform.</p>
        <div className="flex gap-2 mt-5"><img src={assets.googlePlay} alt="Get it on Google Play" className="h-10 rounded border border-white/10" /><img src={assets.appStore} alt="Download on the App Store" className="h-10 rounded border border-white/10" /></div>
      </div>
      <nav aria-label="Company links">
        <h2 className="font-semibold">Company</h2>
        <ul className="mt-5 space-y-3 text-sm text-gray-400">
          <li><Link className="hover:text-white" to="/about">About us</Link></li>
          <li><Link className="hover:text-white" to="/contact">Contact us</Link></li>
          <li><Link className="hover:text-white" to="/privacy">Privacy policy</Link></li>
          <li><Link className="hover:text-white" to="/discover">Discover movies</Link></li>
        </ul>
      </nav>
      <div>
        <h2 className="font-semibold">Get in touch</h2>
        <div className="mt-5 space-y-3 text-sm text-gray-400"><a className="block hover:text-white" href="mailto:support@screentime.app">support@screentime.app</a><a className="block hover:text-white" href="tel:+911234567890">+91 12345 67890</a><p>Daily, 9:00 AM–9:00 PM IST</p></div>
      </div>
    </div>
    <div className="max-w-7xl mx-auto border-t border-white/10 py-5 text-center text-xs text-gray-500">© {new Date().getFullYear()} ScreenTime. All rights reserved.</div>
  </footer>
);

export default SiteFooter;
