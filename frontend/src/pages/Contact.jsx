import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { useState } from "react";

const Contact = () => {
  const [form, setForm] = useState({ name: "", email: "", message: "" });

  const submit = (event) => {
    event.preventDefault();
    const subject = encodeURIComponent(`ScreenTime enquiry from ${form.name}`);
    const body = encodeURIComponent(`Name: ${form.name}\nEmail: ${form.email}\n\n${form.message}`);
    window.location.href = `mailto:support@screentime.app?subject=${subject}&body=${body}`;
  };

  return (
    <main className="min-h-screen px-6 md:px-16 lg:px-32 pt-36 pb-24">
      <section className="max-w-6xl mx-auto grid lg:grid-cols-[0.8fr_1.2fr] gap-8">
        <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-7 md:p-10">
          <p className="text-primary uppercase tracking-[0.28em] text-sm">Contact us</p>
          <h1 className="text-4xl font-semibold mt-4">How can we help?</h1>
          <p className="text-gray-400 mt-4 leading-relaxed">For booking questions, accessibility support, partnership enquiries, or product feedback, contact the ScreenTime team.</p>
          <div className="space-y-5 mt-10">
            <a href="mailto:support@screentime.app" className="flex gap-4 items-center"><span className="contact-icon"><Mail /></span><div><p className="text-sm text-gray-500">Email</p><p>support@screentime.app</p></div></a>
            <a href="tel:+911234567890" className="flex gap-4 items-center"><span className="contact-icon"><Phone /></span><div><p className="text-sm text-gray-500">Phone</p><p>+91 12345 67890</p></div></a>
            <div className="flex gap-4 items-center"><span className="contact-icon"><MapPin /></span><div><p className="text-sm text-gray-500">Support hours</p><p>Daily, 9:00 AM–9:00 PM IST</p></div></div>
          </div>
        </div>

        <form onSubmit={submit} className="rounded-3xl border border-white/10 bg-black/20 p-7 md:p-10">
          <MessageCircle className="text-primary" />
          <h2 className="text-2xl font-semibold mt-4">Send a message</h2>
          <div className="grid sm:grid-cols-2 gap-5 mt-7">
            <label className="space-y-2"><span className="text-sm text-gray-400">Name</span><input required maxLength={80} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} className="field w-full" placeholder="Your name" /></label>
            <label className="space-y-2"><span className="text-sm text-gray-400">Email</span><input required type="email" maxLength={160} value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} className="field w-full" placeholder="you@example.com" /></label>
          </div>
          <label className="block space-y-2 mt-5"><span className="text-sm text-gray-400">Message</span><textarea required minLength={10} maxLength={1200} value={form.message} onChange={(event) => setForm({ ...form, message: event.target.value })} className="field w-full min-h-40 resize-y" placeholder="Tell us what you need help with" /></label>
          <button type="submit" className="mt-6 rounded-full bg-primary px-7 py-3 font-medium">Open email message</button>
        </form>
      </section>
    </main>
  );
};

export default Contact;
