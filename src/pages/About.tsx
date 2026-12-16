import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { ArrowRight, Shield, Star, Users, Car, Award, Phone, MapPin, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

const stats = [
  { value: "500+", label: "Vehicles Sold" },
  { value: "10+", label: "Years Experience" },
  { value: "98%", label: "Customer Satisfaction" },
  { value: "50+", label: "Premium Brands" },
];

const values = [
  {
    icon: Shield,
    title: "Transparency",
    description: "Every vehicle comes with a full history report, honest pricing, and no hidden fees. What you see is what you pay.",
  },
  {
    icon: Star,
    title: "Quality First",
    description: "Our expert team inspects every vehicle inside-out before it reaches our showroom. Only the best make the cut.",
  },
  {
    icon: Users,
    title: "Customer Focus",
    description: "We listen before we sell. Our advisors match you to the right vehicle for your lifestyle, budget, and needs.",
  },
  {
    icon: Award,
    title: "After-Sales Care",
    description: "Our relationship doesn't end at the keys. We offer ongoing support, servicing guidance, and trade-in options.",
  },
];

const whyUs = [
  "In-house financing options available",
  "Full vehicle inspection & valuation reports",
  "Wide selection of new, foreign used & locally used vehicles",
  "Dedicated sales consultant for every client",
  "Trade-in and part-exchange welcome",
  "Flexible viewing — weekdays and weekends",
];

export default function About() {
  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>About Gold Standard Cars | Premier Car Dealership Nairobi, Kenya</title>
        <meta name="description" content="Gold Standard Cars is Nairobi's premier car dealership. Learn about our mission, values, and commitment to transparent, quality vehicle sales. Visit our showroom on Ngong Road." />
        <meta name="keywords" content="about Gold Standard Cars, car dealer Nairobi Kenya, trusted car dealership, used car dealer Nairobi, luxury car dealer Kenya, vehicle showroom Nairobi" />
        <meta name="robots" content="index, follow" />
        <link rel="canonical" href="https://www.goldstandardcars.co.ke/about" />
        <meta property="og:title" content="About Gold Standard Cars | Nairobi's Premier Car Dealership" />
        <meta property="og:description" content="Learn about Gold Standard Cars — our mission, values, and commitment to delivering the finest vehicles in Kenya." />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://www.goldstandardcars.co.ke/about" />
        <meta property="og:image" content="https://www.goldstandardcars.co.ke/logo.png" />
        <meta property="og:site_name" content="Gold Standard Cars" />
        <meta name="twitter:card" content="summary" />
        <meta name="twitter:title" content="About Gold Standard Cars — Nairobi Car Dealership" />
        <meta name="twitter:description" content="Nairobi's premier car dealership. Transparent pricing, quality vehicles, NTSA transfer assistance." />
      </Helmet>

      <Navigation />

      {/* Hero */}
      <section className="relative overflow-hidden bg-gray-950 py-0 flex items-center">
        {/* Background image with overlay */}
        <div
          className="absolute inset-0 bg-cover bg-center opacity-20"
          style={{ backgroundImage: "url('/slider/hero-dealership-new.png')" }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black via-black/80 to-transparent" />

        {/* Decorative gold accent */}
        <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-transparent via-yellow-500/60 to-transparent" />

        <div className="relative container mx-auto px-4 sm:px-6 py-4 sm:py-5">
          <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-yellow-500/80 mb-1.5">
            Our Story
          </p>
          <h1
            className="text-2xl sm:text-3xl font-black text-white leading-tight tracking-tight mb-2 max-w-2xl"
            style={{ fontFamily: "'Playfair Display', serif" }}
          >
            Redefining the Luxury Drive.
          </h1>
          <p className="text-xs text-gray-400 max-w-lg leading-relaxed mb-3 hidden sm:block">
            Kenya's premier destination for premium vehicles — built on trust, quality, and passion for the road.
          </p>
          <Link to="/vehicles">
            <Button className="bg-yellow-500 hover:bg-yellow-400 text-black font-bold px-4 py-2 rounded-xl text-xs shadow-lg shadow-yellow-500/20 transition-all">
              Browse Our Fleet
              <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
            </Button>
          </Link>
        </div>
      </section>


      {/* Mission */}
      <section className="py-8 sm:py-16 bg-background">
        <div className="container mx-auto px-3 sm:px-6 max-w-5xl">
          <div className="grid md:grid-cols-2 gap-6 sm:gap-12 items-center">
            <div>
              <span className="inline-block text-[10px] sm:text-xs font-bold uppercase tracking-[0.25em] text-yellow-600 mb-3">Who We Are</span>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-foreground leading-tight mb-4" style={{ fontFamily: "'Playfair Display', serif" }}>
                More Than a Dealership
              </h2>
              <p className="text-sm text-muted-foreground leading-relaxed mb-3">
                Founded with a single purpose — to make the dream of owning a world-class vehicle a reality for every Kenyan — Gold Standard Cars has grown into one of the most trusted names in the automotive industry.
              </p>
              <p className="text-sm text-muted-foreground leading-relaxed mb-5 hidden sm:block">
                We source the finest brand new, foreign used, and locally certified vehicles and pair them with an experience that's as premium as the cars we sell. No pressure, no gimmicks — just honest advice and exceptional service.
              </p>
              <div className="flex items-center gap-3">
                <div className="w-8 h-0.5 bg-yellow-500 rounded-full" />
                <span className="text-xs sm:text-sm font-semibold text-foreground italic">"Your satisfaction is our standard."</span>
              </div>
            </div>

            {/* Visual card */}
            <div className="relative mt-4 sm:mt-0 mx-1 sm:mx-0">
              <div className="rounded-2xl overflow-hidden aspect-[16/9] sm:aspect-[4/3] bg-gray-900 shadow-2xl">
                <img
                  src="/slider/hero-dealership-new.png"
                  alt="Gold Standard Cars showroom"
                  className="w-full h-full object-cover object-center opacity-80"
                  loading="lazy"
                  decoding="async"
                  onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-3 sm:p-5 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Car className="h-4 w-4 text-yellow-400 shrink-0" />
                    <span className="text-white font-bold text-xs">Premium Showroom · Ngong Road</span>
                  </div>
                  <span className="text-[10px] text-white/50 font-medium hidden sm:block">Gold Standard Cars</span>
                </div>
              </div>
              {/* Floating badge — tucked inside on mobile so it doesn't overflow */}
              <div className="absolute bottom-3 right-3 sm:-bottom-5 sm:-right-5 bg-yellow-500 text-black rounded-xl sm:rounded-2xl px-3 sm:px-5 py-2 sm:py-4 shadow-xl shadow-yellow-500/30">
                <p className="text-lg sm:text-2xl font-black leading-none">10+</p>
                <p className="text-[9px] sm:text-[10px] font-bold uppercase tracking-widest mt-0.5">Years of Trust</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="pt-0 pb-8 sm:pb-16 bg-gray-950 overflow-hidden">
        <div className="container mx-auto px-3 sm:px-6 max-w-5xl">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2 sm:gap-4 mb-5 sm:mb-10 pt-8 sm:pt-0">
            <div>
              <span className="inline-block text-[10px] sm:text-xs font-bold uppercase tracking-[0.25em] text-yellow-500/70 mb-2">What Drives Us</span>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-white leading-tight" style={{ fontFamily: "'Playfair Display', serif" }}>
                Our Core Values
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-gray-400 max-w-xs leading-relaxed hidden sm:block">
              Everything we do is guided by four principles that put you first.
            </p>
          </div>

          {/* Values grid */}
          <div className="grid grid-cols-2 sm:grid-cols-2 gap-2 sm:gap-3">
            {values.map((v, i) => (
              <div
                key={v.title}
                className={`group relative rounded-xl p-3.5 sm:p-5 overflow-hidden transition-all duration-300 ${
                  i % 2 === 0
                    ? "bg-white/5 border border-white/10 hover:border-yellow-500/30"
                    : "bg-yellow-500 hover:bg-yellow-400"
                }`}
              >
                <span className={`absolute top-2 right-2 text-4xl sm:text-5xl font-black leading-none select-none pointer-events-none ${
                  i % 2 === 0 ? "text-white/5" : "text-black/10"
                }`}>{i + 1}</span>

                <div className={`w-7 h-7 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center mb-2.5 sm:mb-3 transition-colors duration-300 ${
                  i % 2 === 0 ? "bg-yellow-500/15 group-hover:bg-yellow-500" : "bg-black/15"
                }`}>
                  <v.icon className={`h-3.5 w-3.5 sm:h-4 sm:w-4 transition-colors duration-300 ${
                    i % 2 === 0 ? "text-yellow-400 group-hover:text-black" : "text-black"
                  }`} />
                </div>

                <h3 className={`text-xs sm:text-sm font-black mb-1 ${i % 2 === 0 ? "text-white" : "text-black"}`}>
                  {v.title}
                </h3>
                <p className={`text-[11px] sm:text-xs leading-relaxed ${i % 2 === 0 ? "text-gray-400" : "text-black/70"}`}>
                  {v.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why choose us */}
      <section className="py-8 sm:py-14 bg-background">
        <div className="container mx-auto px-3 sm:px-6 max-w-5xl">
          <div className="grid md:grid-cols-2 gap-6 sm:gap-12 items-start">
            <div>
              <span className="inline-block text-[10px] sm:text-xs font-bold uppercase tracking-[0.25em] text-yellow-600 mb-3">Why Gold Standard</span>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-foreground leading-tight mb-4 sm:mb-6" style={{ fontFamily: "'Playfair Display', serif" }}>
                The Gold Standard Difference
              </h2>
              <ul className="space-y-2.5">
                {whyUs.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <CheckCircle className="h-4 w-4 sm:h-5 sm:w-5 text-yellow-500 shrink-0 mt-0.5" />
                    <span className="text-xs sm:text-sm text-muted-foreground">{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Dark card */}
            <div className="bg-gray-950 rounded-2xl p-5 sm:p-8 text-white shadow-2xl border border-white/5">
              <div className="mb-4 sm:mb-6">
                <h3 className="text-lg sm:text-xl font-black mb-2" style={{ fontFamily: "'Playfair Display', serif" }}>
                  Our Promise to You
                </h3>
                <p className="text-gray-400 text-xs sm:text-sm leading-relaxed">
                  Every car we sell has been rigorously vetted. From the chassis to the cabin, we inspect what matters most so you drive away with complete confidence.
                </p>
              </div>
              <div className="border-t border-white/10 pt-4 sm:pt-6 space-y-2.5 sm:space-y-3">
                {["100% inspected & verified vehicles", "Transparent pricing — no hidden costs", "Full documentation assistance", "Post-sale support & guidance"].map((p) => (
                  <div key={p} className="flex items-center gap-2.5">
                    <div className="w-1.5 h-1.5 rounded-full bg-yellow-500 shrink-0" />
                    <span className="text-xs sm:text-sm text-gray-300">{p}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative overflow-hidden py-10 sm:py-16 bg-gray-950">
        <div className="absolute -top-24 -left-24 w-72 h-72 bg-yellow-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-yellow-500/5 rounded-full blur-3xl pointer-events-none" />
        <div className="relative container mx-auto px-4 sm:px-6 text-center max-w-2xl">
          <p className="text-[10px] sm:text-xs font-bold uppercase tracking-[0.3em] text-yellow-500/70 mb-3">Get in Touch</p>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-white mb-3 sm:mb-4" style={{ fontFamily: "'Playfair Display', serif" }}>
            Ready to Find Your Vehicle?
          </h2>
          <p className="text-gray-400 text-xs sm:text-sm leading-relaxed mb-6 sm:mb-8 max-w-sm mx-auto">
            Visit our showroom in Nairobi or reach out to our team. We're here to help you find the perfect vehicle at the right price.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link to="/vehicles" className="w-full sm:w-auto">
              <Button className="bg-yellow-500 hover:bg-yellow-400 text-black font-bold px-6 py-3 rounded-xl text-sm w-full touch-manipulation">
                <Car className="mr-2 h-4 w-4" />
                Browse Vehicles
              </Button>
            </Link>
            <Link to="/contact" className="w-full sm:w-auto">
              <Button className="bg-white hover:bg-gray-100 text-black font-bold px-6 py-3 rounded-xl text-sm w-full touch-manipulation">
                <Phone className="mr-2 h-4 w-4" />
                Contact Us
              </Button>
            </Link>
          </div>
          <div className="flex items-center justify-center gap-2 mt-5 text-gray-500 text-xs">
            <MapPin className="h-3.5 w-3.5" />
            <span>Ngong Road, Nairobi</span>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
