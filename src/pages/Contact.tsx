import { useState, useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import {
  Mail,
  Phone,
  MapPin,
  Clock,
  Send,
  MessageSquare,
  Facebook,
  Instagram,
} from "lucide-react";

const inquiryTypes = [
  { value: "general", label: "General Inquiry" },
  { value: "vehicle", label: "Vehicle Inquiry" },
  { value: "after-sales", label: "After-Sales Support" },
];

const contactDetails = [
  {
    icon: Phone,
    label: "Call Us",
    value: "0725 069988 / 0727 309518",
    sub: "Mon – Sun, 8am – 8pm",
    href: "tel:+254725069988",
  },
  {
    icon: Mail,
    label: "Email Us",
    value: "support@goldstandardcars.co.ke",
    sub: "We reply within 24 hours",
    href: "mailto:support@goldstandardcars.co.ke",
  },
  {
    icon: MapPin,
    label: "Visit Us",
    value: "Nairobi, Kenya",
    sub: "Open for viewings by appointment",
    href: "https://maps.google.com/?q=Nairobi,Kenya",
  },
  {
    icon: Clock,
    label: "Showroom Hours",
    value: "Mon – Sat: 8am – 7pm",
    sub: "Sunday: 10am – 4pm",
    href: null,
  },
];

const faqs = [
  {
    q: "Can I book a test drive?",
    a: "Absolutely. Select 'Book a Test Drive' in the form and let us know which vehicle you're interested in. We'll arrange a time that works for you.",
  },
  {
    q: "Do you accept trade-ins?",
    a: "Yes. Bring your current vehicle for a free valuation. We accept most makes and models as part or full payment toward your new car.",
  },
  {
    q: "Is financing available?",
    a: "We work with trusted finance partners to offer flexible payment plans. Contact us and we'll walk you through the available options.",
  },
  {
    q: "Are your vehicles inspected?",
    a: "Every vehicle on our lot undergoes a thorough multi-point inspection before listing. We only sell cars we're proud to put our name on.",
  },
];

const Contact = () => {
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    inquiryType: "general",
    message: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [cursor, setCursor] = useState({ x: -200, y: -200 });
  const [cursorVisible, setCursorVisible] = useState(false);
  useEffect(() => {
    const move = (e: MouseEvent) => { setCursor({ x: e.clientX, y: e.clientY }); setCursorVisible(true); };
    const hide = () => setCursorVisible(false);
    window.addEventListener('mousemove', move);
    window.addEventListener('mouseleave', hide);
    return () => { window.removeEventListener('mousemove', move); window.removeEventListener('mouseleave', hide); };
  }, []);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      toast({ title: "Message sent!", description: "We'll be in touch within 24 hours." });
      setFormData({ name: "", email: "", phone: "", inquiryType: "general", message: "" });
    }, 1800);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Custom cursor glow */}
      <div
        className="pointer-events-none fixed z-[9999] transition-opacity duration-300"
        style={{ opacity: cursorVisible ? 1 : 0 }}
      >
        <div
          className="absolute rounded-full blur-2xl"
          style={{
            width: 180, height: 180,
            background: 'radial-gradient(circle, rgba(255,220,80,0.45) 0%, rgba(220,50,50,0.25) 60%, transparent 100%)',
            transform: `translate(${cursor.x - 90}px, ${cursor.y - 90}px)`,
            transition: 'transform 0.15s ease-out',
          }}
        />
        <div
          className="absolute rounded-full"
          style={{
            width: 10, height: 10,
            background: 'radial-gradient(circle, #fff 0%, #ffd700 60%)',
            boxShadow: '0 0 8px 3px rgba(255,215,0,0.8)',
            transform: `translate(${cursor.x - 5}px, ${cursor.y - 5}px)`,
            transition: 'transform 0.05s linear',
          }}
        />
      </div>

      <Helmet>
        <title>Contact Us | Book a Test Drive in Nairobi — Gold Standard Cars</title>
        <meta name="description" content="Contact Gold Standard Cars in Nairobi. Book a test drive, enquire about a vehicle, or visit our showroom on Ngong Road. Call 0725 069988 or email us today." />
        <meta name="keywords" content="contact Gold Standard Cars, book test drive Nairobi, car dealer contact Kenya, visit car showroom Nairobi, buy car Kenya enquiry, Gold Standard Cars phone number" />
        <meta name="robots" content="index, follow" />
        <meta name="geo.region" content="KE-110" />
        <meta name="geo.placename" content="Nairobi, Kenya" />
        <link rel="canonical" href="https://www.goldstandardcars.co.ke/contact" />
        <meta property="og:title" content="Contact Gold Standard Cars | Nairobi Car Dealership" />
        <meta property="og:description" content="Book a test drive, enquire about a vehicle, or visit our Ngong Road showroom. Call 0725 069988." />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://www.goldstandardcars.co.ke/contact" />
        <meta property="og:image" content="https://www.goldstandardcars.co.ke/logo.png" />
        <meta property="og:site_name" content="Gold Standard Cars" />
        <meta name="twitter:card" content="summary" />
        <meta name="twitter:title" content="Contact Gold Standard Cars Nairobi" />
        <meta name="twitter:description" content="Book a test drive or enquire about a vehicle. Call 0725 069988 or visit our Ngong Road showroom." />
      </Helmet>

      <Navigation />

      {/* Hero */}
      <section className="relative overflow-hidden bg-gray-950 py-4 sm:py-5 flex items-center">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-15"
          style={{ backgroundImage: "url('/slider/hero-dealership-new.png')" }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black via-black/85 to-transparent" />
        <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-transparent via-yellow-500/60 to-transparent" />

        <div className="relative container mx-auto px-4 sm:px-6">
          <p className="text-[10px] sm:text-xs font-bold uppercase tracking-[0.3em] text-yellow-500/80 mb-2 sm:mb-3">
            We'd Love to Hear From You
          </p>
          <h1
            className="text-2xl sm:text-4xl md:text-5xl font-black text-white leading-[1.05] mb-2 sm:mb-4 max-w-xl"
            style={{ fontFamily: "'Playfair Display', serif" }}
          >
            Get in Touch.
          </h1>
          <p className="text-gray-300 text-xs sm:text-base max-w-lg leading-relaxed hidden sm:block">
            Whether you want to book a test drive, ask about a vehicle, or simply drop by — our team is ready to help.
          </p>
        </div>
      </section>

      {/* Contact cards */}
      <section className="bg-gray-950 pb-6 sm:pb-10 pt-4 sm:pt-0">
        <div className="container mx-auto px-3 sm:px-6">
          {/* Mobile: vertical list — Desktop: 4-col grid */}
          <div className="flex flex-col sm:grid sm:grid-cols-2 md:grid-cols-4 gap-2 sm:gap-3">
            {contactDetails.map((item) => {
              const Tag = item.href ? "a" : "div";
              const props = item.href
                ? { href: item.href, target: "_blank", rel: "noopener noreferrer" }
                : {};
              return (
                <Tag
                  key={item.label}
                  {...(props as any)}
                  className="group bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl sm:rounded-2xl p-3.5 sm:p-5 transition-all duration-200 flex items-center gap-3 sm:flex-col sm:items-start sm:gap-0"
                >
                  <div className="w-9 h-9 rounded-xl bg-yellow-500/15 flex items-center justify-center shrink-0 group-hover:bg-yellow-500 transition-colors duration-200 sm:mb-3">
                    <item.icon className="h-4 w-4 text-yellow-400 group-hover:text-black transition-colors duration-200" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-gray-500 mb-0.5">{item.label}</p>
                    <p className="text-sm font-semibold text-white leading-snug truncate">{item.value}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{item.sub}</p>
                  </div>
                </Tag>
              );
            })}
          </div>
        </div>
      </section>

      {/* Form + Info */}
      <section className="py-8 sm:py-14 bg-background">
        <div className="container mx-auto px-3 sm:px-6 max-w-5xl">

          {/* Section header */}
          <div className="mb-6 sm:mb-10">
            <span className="inline-block text-[10px] sm:text-xs font-bold uppercase tracking-[0.25em] text-yellow-600 mb-2">
              Send a Message
            </span>
            <h2
              className="text-2xl sm:text-3xl md:text-4xl font-black text-foreground leading-tight"
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              How Can We Help?
            </h2>
          </div>

          <div className="grid md:grid-cols-5 gap-4 sm:gap-8 items-start">

            {/* Form — takes 3 cols on desktop */}
            <div className="md:col-span-3 bg-white border border-border/50 rounded-2xl shadow-sm p-5 sm:p-8">
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Full Name *</label>
                    <Input
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="John Kamau"
                      required
                      className="h-11 rounded-xl border-gray-200 focus:border-yellow-500 focus:ring-yellow-500/20 text-sm bg-gray-50"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Phone *</label>
                    <Input
                      name="phone"
                      type="tel"
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="07XX XXX XXX"
                      required
                      className="h-11 rounded-xl border-gray-200 focus:border-yellow-500 focus:ring-yellow-500/20 text-sm bg-gray-50"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Email</label>
                  <Input
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="you@example.com"
                    className="h-11 rounded-xl border-gray-200 focus:border-yellow-500 focus:ring-yellow-500/20 text-sm bg-gray-50"
                  />
                </div>

                {/* Inquiry type pills */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Inquiry Type</label>
                  <div className="flex flex-wrap gap-2">
                    {inquiryTypes.map((t) => (
                      <button
                        key={t.value}
                        type="button"
                        onClick={() => setFormData(p => ({ ...p, inquiryType: t.value }))}
                        className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all touch-manipulation ${
                          formData.inquiryType === t.value
                            ? "bg-yellow-500 border-yellow-500 text-black shadow-sm"
                            : "bg-gray-50 border-gray-200 text-gray-500 hover:border-yellow-400 hover:text-yellow-600"
                        }`}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Message *</label>
                  <Textarea
                    name="message"
                    value={formData.message}
                    onChange={handleChange}
                    placeholder="Tell us about the vehicle you're looking for, or ask us anything..."
                    rows={4}
                    required
                    className="rounded-xl border-gray-200 focus:border-yellow-500 focus:ring-yellow-500/20 resize-none text-sm bg-gray-50"
                  />
                </div>

                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full h-12 bg-gray-950 hover:bg-gray-800 text-white font-bold rounded-xl text-sm shadow-lg transition-all touch-manipulation"
                >
                  {isSubmitting ? (
                    <span className="flex items-center gap-2">
                      <span className="animate-spin rounded-full h-4 w-4 border-2 border-white/30 border-t-white" />
                      Sending…
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      <Send className="h-4 w-4" />
                      Send Message
                    </span>
                  )}
                </Button>
              </form>
            </div>

            {/* Right panel — takes 2 cols on desktop */}
            <div className="md:col-span-2 flex flex-col gap-3 sm:gap-4">

              {/* Quick actions — 2 tappable buttons on mobile */}
              <a
                href="tel:+254725069988"
                className="flex items-center gap-3 bg-gray-950 hover:bg-gray-800 rounded-2xl p-4 transition-all group touch-manipulation"
              >
                <div className="w-10 h-10 rounded-xl bg-yellow-500/20 flex items-center justify-center shrink-0">
                  <Phone className="h-4 w-4 text-yellow-400" />
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-gray-500">Call Us</p>
                  <p className="text-sm font-bold text-white">0725 069988 / 0727 309518</p>
                </div>
                <svg className="h-4 w-4 text-gray-600 group-hover:text-yellow-400 transition-colors ml-auto shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
              </a>

              <a
                href="https://wa.me/254725069988"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 bg-[#25D366]/10 hover:bg-[#25D366]/20 border border-[#25D366]/30 rounded-2xl p-4 transition-all group touch-manipulation"
              >
                <div className="w-10 h-10 rounded-xl bg-[#25D366] flex items-center justify-center shrink-0">
                  <MessageSquare className="h-4 w-4 text-white" />
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-gray-500">WhatsApp</p>
                  <p className="text-sm font-bold text-foreground">Chat Now</p>
                </div>
                <svg className="h-4 w-4 text-gray-400 group-hover:translate-x-0.5 transition-transform ml-auto shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
              </a>

              {/* Social */}
              <div className="grid grid-cols-2 gap-2">
                <a
                  href="https://www.facebook.com/dalalidrinks"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 py-2.5 rounded-xl border border-border/60 hover:border-blue-400 hover:bg-blue-50 text-xs font-semibold text-muted-foreground hover:text-blue-600 transition-all touch-manipulation"
                >
                  <Facebook className="h-3.5 w-3.5" /> Facebook
                </a>
                <a
                  href="https://www.instagram.com/dalalidrinks"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 py-2.5 rounded-xl border border-border/60 hover:border-pink-400 hover:bg-pink-50 text-xs font-semibold text-muted-foreground hover:text-pink-600 transition-all touch-manipulation"
                >
                  <Instagram className="h-3.5 w-3.5" /> Instagram
                </a>
              </div>
            </div>

          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Contact;
