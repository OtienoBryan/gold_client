import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { useEffect, useRef, useState } from "react";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { ArrowRight, Globe, Shield, CheckCircle } from "lucide-react";

const STEPS = [
  { number: "01", title: "Sale at a Car Auction",         tag: "Sourcing",        phase: "abroad", image: "/process/step1-auction.jpg",   description: "Our team attends major international auctions across Japan, UK, UAE, and the USA — assessing history, mileage, and condition before bidding on only the finest lots." },
  { number: "02", title: "Post-Purchase Inspection",      tag: "Quality Control", phase: "abroad", image: "/process/step2-inspection.jpg", description: "Every purchased vehicle undergoes a full mechanical, structural, and cosmetic inspection at a certified centre before moving forward." },
  { number: "03", title: "Loaded onto a Transporter",     tag: "Logistics",       phase: "abroad", image: "/process/step3-loading.jpg",   description: "Cleared vehicles are secured onto multi-car transporters, logged on a shipping manifest, and dispatched to the export port." },
  { number: "04", title: "En Route to the Shipyard",      tag: "Transit",         phase: "abroad", image: "/process/step4-enroute.jpg",   description: "The convoy heads to the export port with real-time tracking while our team coordinates with port authority for a seamless handover." },
  { number: "05", title: "Staged at the Shipping Yard",   tag: "Port Ops",        phase: "abroad", image: "/process/step5-shipyard.jpg",  description: "Vehicles are staged at the terminal. Export documentation, Bill of Lading, and VIN verification are completed before the vessel arrives." },
  { number: "06", title: "Loaded Aboard a RoRo Vessel",   tag: "Ocean Freight",   phase: "abroad", image: "/process/step6-shipping.jpg",  description: "Your vehicle drives aboard a Roll-on/Roll-off cargo vessel — the safest shipping method. Transit to Mombasa takes 21–28 days." },
  { number: "07", title: "Arrival at Mombasa Port",       tag: "Port Arrival",    phase: "kenya",  image: "/process/step7-arrival.jpg",   description: "The vessel docks at Kilindini Harbour. Our clearing agents verify the Bill of Lading and initiate port entry immediately upon berthing." },
  { number: "08", title: "KRA Customs Clearance",         tag: "Customs",         phase: "kenya",  image: "/process/step8-customs.jpg",   description: "KRA officers inspect every vehicle at the Port Inspection Bay. We manage all duties — import, excise, VAT, and IDF — for full compliance." },
  { number: "09", title: "Delivered to Our Showroom",     tag: "Delivery",        phase: "kenya",  image: "/process/step9-delivery.png",  description: "Post-clearance, the vehicle is transported to our Nairobi showroom. Our team receives and signs off — completing a journey spanning continents." },
  { number: "10", title: "Ready for You",                  tag: "For Sale",        phase: "kenya",  image: "/process/step9-showroom.jpg",  description: "A final detail, re-inspection, and documentation check. The vehicle is displayed fully duty-paid, with clean paperwork and ready for a test drive." },
];

function useInView(threshold = 0.1) {
  const ref = useRef<HTMLDivElement>(null);
  const [vis, setVis] = useState(false);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setVis(true); obs.disconnect(); } }, { threshold });
    obs.observe(el); return () => obs.disconnect();
  }, [threshold]);
  return { ref, vis };
}

const STEP_THEMES = [
  "light", "dark", "light", "dark", "light",
  "black", // ocean freight — full black
  "dark", "light", "dark",
  "gold",  // final step — gold
] as const;

type Theme = typeof STEP_THEMES[number];

function cardBg(theme: Theme) {
  if (theme === "dark")  return "bg-gray-800 border-gray-700";
  if (theme === "black") return "bg-gray-900 border-gray-800";
  if (theme === "gold")  return "bg-yellow-500 border-yellow-400";
  return "bg-white border-gray-100";
}
function cardTitle(theme: Theme) {
  if (theme === "gold") return "text-black";
  if (theme === "light") return "text-gray-900";
  return "text-white";
}
function cardDesc(theme: Theme) {
  if (theme === "gold") return "text-black/70";
  if (theme === "light") return "text-gray-400";
  return "text-gray-400";
}
function spineBg(theme: Theme) {
  if (theme === "gold") return "bg-black/40";
  if (theme === "light") return "bg-yellow-500/60";
  return "bg-yellow-500/50";
}
function dotBorder(theme: Theme) {
  if (theme === "gold") return "border-black/20";
  if (theme === "light") return "border-white";
  return "border-gray-800";
}
function dotRing(theme: Theme) {
  if (theme === "gold") return "ring-black/20";
  return "ring-yellow-400/30";
}
function arcColor(theme: Theme) {
  if (theme === "gold") return "border-black/40";
  return "border-yellow-500/80";
}
function arrowColor(theme: Theme) {
  if (theme === "gold") return "text-black/40";
  return "text-yellow-500/80";
}

function ZigzagStep({ step, index, isLast, theme }: { step: typeof STEPS[0]; index: number; isLast: boolean; theme: Theme }) {
  const { ref, vis } = useInView(0.15);
  const isLeft = index % 2 === 0;

  const glowColor = theme === "gold" ? "0 0 40px 8px rgba(234,179,8,0.35), 0 0 80px 20px rgba(234,179,8,0.15)"
    : theme === "dark"  ? "0 0 40px 8px rgba(234,179,8,0.18), 0 0 80px 20px rgba(234,179,8,0.08)"
    : theme === "black" ? "0 0 50px 12px rgba(234,179,8,0.25), 0 0 100px 30px rgba(234,179,8,0.10)"
    : "0 4px 24px 0 rgba(0,0,0,0.08)";

  const Card = ({ align }: { align: "left" | "right" }) => (
    <div
      className={`w-full rounded-xl sm:rounded-2xl overflow-hidden border group ${cardBg(theme)}`}
      style={{ willChange: "transform, opacity", transition: `opacity .6s ease, transform .6s ease`, opacity: vis ? 1 : 0, transform: vis ? "translateY(0)" : "translateY(16px)", boxShadow: vis ? glowColor : "none" }}
    >
      {/* Image — compact on mobile */}
      <div className="relative overflow-hidden h-36 sm:h-auto sm:aspect-[16/9] bg-gray-200">
        <img src={step.image} alt={step.title} loading="eager" decoding="async" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
        {/* Mobile: title overlay on image */}
        <div className="sm:hidden absolute bottom-0 inset-x-0 px-2 pb-1.5">
          <p className="text-white text-[9px] font-bold leading-tight line-clamp-2">{step.title}</p>
        </div>
        {/* Desktop: tag badge */}
        <span className={`hidden sm:block absolute bottom-3 ${align === "left" ? "left-3" : "right-3"} ${theme === "gold" ? "bg-black text-yellow-400" : "bg-yellow-400 text-black"} text-[9px] font-bold tracking-widest uppercase px-2.5 py-1 rounded-full`}>
          {step.tag}
        </span>
      </div>
      {/* Text — desktop only */}
      <div className="hidden sm:block px-5 py-4">
        <h3 className={`text-sm font-bold mb-1 leading-snug ${cardTitle(theme)}`}>{step.title}</h3>
        <p className={`text-xs leading-relaxed ${cardDesc(theme)}`}>{step.description}</p>
      </div>
    </div>
  );

  return (
    <div ref={ref} className="relative">
      {/* ── Zigzag: all screen sizes ── */}
      <div className="flex items-stretch min-h-[100px] sm:min-h-[200px] max-w-6xl mx-auto px-1 sm:px-6">

        {/* Left side */}
        <div className="flex-1 sm:w-[44%] flex items-center justify-end pr-1 sm:pr-10 py-2 sm:py-4">
          {isLeft && <Card align="left" />}
        </div>

        {/* Center spine */}
        <div className="w-8 sm:w-[12%] shrink-0 flex flex-col items-center relative">
          <div className={`flex-1 w-[2px] sm:w-[3px] ${spineBg(theme)}`} style={{ background: theme === "gold" ? "rgba(0,0,0,0.3)" : undefined }} />

          <div
            className={`relative z-10 w-7 h-7 sm:w-16 sm:h-16 rounded-full bg-yellow-500 border-2 sm:border-[5px] shadow-md sm:shadow-xl ring-2 sm:ring-4 flex items-center justify-center shrink-0 ${dotBorder(theme)} ${dotRing(theme)}`}
            style={{ willChange: "transform, opacity", transition: `opacity .5s ease .15s, transform .5s ease .15s`, opacity: vis ? 1 : 0, transform: vis ? "scale(1)" : "scale(0.6)" }}
          >
            <span className="text-black font-black text-[9px] sm:text-lg leading-none">{step.number}</span>
          </div>

          {!isLast ? (
            <div className="flex-1 w-[2px] sm:w-[3px] relative min-h-[32px] sm:min-h-[80px]">
              <div className={`absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-[2px] sm:w-[3px] ${spineBg(theme)}`} />
              <div className={`absolute bottom-0 w-10 h-6 sm:w-40 sm:h-20 border-b-[2px] sm:border-b-[3px] ${arcColor(theme)} ${isLeft ? "left-1/2 border-r-[2px] sm:border-r-[3px] rounded-br-[24px] sm:rounded-br-[70px]" : "right-1/2 border-l-[2px] sm:border-l-[3px] border-r-0 rounded-bl-[24px] sm:rounded-bl-[70px]"}`} />
              <div className={`absolute bottom-0 text-[7px] sm:text-sm leading-none ${arrowColor(theme)} ${isLeft ? "right-[calc(50%-40px)] sm:right-[calc(50%-160px)]" : "left-[calc(50%-40px)] sm:left-[calc(50%-160px)]"}`} style={{ transform: "translateY(4px)" }}>▼</div>
            </div>
          ) : (
            <div className={`flex-1 w-[2px] sm:w-[3px] bg-gradient-to-b ${theme === "gold" ? "from-black/30" : "from-yellow-500/60"} to-transparent`} />
          )}
        </div>

        {/* Right side */}
        <div className="flex-1 sm:w-[44%] flex items-center justify-start pl-1 sm:pl-10 py-2 sm:py-4">
          {!isLeft && <Card align="right" />}
        </div>
      </div>
    </div>
  );
}

export default function ImportProcess() {
  const [scrollY, setScrollY] = useState(0);
  useEffect(() => {
    const fn = () => setScrollY(window.scrollY);
    window.addEventListener("scroll", fn, { passive: true });
    return () => window.removeEventListener("scroll", fn);
  }, []);

  const abroad = STEPS.filter(s => s.phase === "abroad");
  const kenya  = STEPS.filter(s => s.phase === "kenya");

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Helmet>
        <title>How We Import Vehicles | Gold Standard Cars</title>
        <meta name="description" content="A transparent 10-step look at how Gold Standard Cars sources, ships, and delivers premium vehicles from international auctions to Kenya." />
      </Helmet>
      <Navigation />

      {/* ── Hero ── */}
      <section className="relative bg-black overflow-hidden flex items-center justify-center">
        <div className="absolute inset-0 opacity-[0.04]" style={{ backgroundImage: "linear-gradient(#fff 1px,transparent 1px),linear-gradient(90deg,#fff 1px,transparent 1px)", backgroundSize: "50px 50px" }} />
        <div className="absolute inset-0 pointer-events-none" style={{ transform: `translateY(${scrollY * 0.2}px)`, background: "radial-gradient(ellipse 90% 70% at 50% 90%, #EAB30812 0%, transparent 65%)" }} />
        <div className="relative text-center px-5 max-w-3xl mx-auto py-5">
          <h1 className="font-playfair text-3xl sm:text-4xl font-black text-white leading-tight mb-2">
            How We Bring <span className="text-yellow-400">Your Car to Kenya</span>
          </h1>
          <p className="text-gray-400 text-xs sm:text-sm max-w-md mx-auto">
            End-to-end transparency — from auction floor abroad to our Nairobi showroom.
          </p>
        </div>
      </section>

      {/* ── Stats bar ── */}
      <div className="bg-white border-b border-gray-100">
        <div className="max-w-4xl mx-auto px-5 py-5 grid grid-cols-3 gap-4 text-center">
          {[
            { icon: Globe,       label: "Countries Sourced", value: "4+"      },
            { icon: CheckCircle, label: "Process Steps",     value: "10"      },
            { icon: Shield,      label: "Duty Compliance",   value: "100%"    },
          ].map(({ icon: Icon, label, value }) => (
            <div key={label} className="flex flex-col items-center gap-1">
              <Icon className="h-4 w-4 text-yellow-500" />
              <p className="text-base sm:text-xl font-black text-gray-900">{value}</p>
              <p className="text-[8px] sm:text-[10px] text-gray-400 font-medium uppercase tracking-wider">{label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* ── Zigzag: Overseas ── */}
      <section id="steps" className="pt-6 sm:pt-14 pb-2 sm:pb-6 w-full">
        <div className="flex items-center gap-3 mb-5 sm:mb-10">
          <div className="flex-1 h-px bg-gray-200" />
          <span className="text-[10px] font-bold tracking-[0.3em] uppercase text-gray-400 px-3 py-1 bg-gray-100 rounded-full">Phase 1 · Overseas</span>
          <div className="flex-1 h-px bg-gray-200" />
        </div>
        {abroad.map((step, i) => (
          <ZigzagStep key={step.number} step={step} index={i} isLast={i === abroad.length - 1} theme={STEP_THEMES[i]} />
        ))}
      </section>

      {/* ── Chapter break ── */}
      <div className="bg-gray-950 py-8 sm:py-12 px-5 text-center relative overflow-hidden my-3 sm:my-6">
        <div className="absolute inset-0 opacity-[0.04]" style={{ backgroundImage: "linear-gradient(#fff 1px,transparent 1px),linear-gradient(90deg,#fff 1px,transparent 1px)", backgroundSize: "40px 40px" }} />
        <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse 60% 100% at 50% 100%, #EAB30810 0%, transparent 70%)" }} />
        <div className="relative">
          <p className="text-yellow-500 text-[10px] font-bold tracking-[0.35em] uppercase mb-2">Now arriving</p>
          <h2 className="font-playfair text-3xl sm:text-5xl font-black text-white">In Kenya.</h2>
        </div>
      </div>

      {/* ── Zigzag: Kenya ── */}
      <section className="pt-2 pb-8 sm:pb-14 w-full">
        <div className="flex items-center gap-3 mb-5 sm:mb-10">
          <div className="flex-1 h-px bg-gray-200" />
          <span className="text-[10px] font-bold tracking-[0.3em] uppercase text-gray-400 px-3 py-1 bg-gray-100 rounded-full">Phase 2 · In Kenya</span>
          <div className="flex-1 h-px bg-gray-200" />
        </div>
        {kenya.map((step, i) => (
          <ZigzagStep key={step.number} step={step} index={i} isLast={i === kenya.length - 1} theme={STEP_THEMES[6 + i]} />
        ))}
      </section>

      {/* ── CTA ── */}
      <section className="bg-black py-12 sm:py-20 text-center px-5 relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none" style={{ background: "radial-gradient(ellipse 60% 80% at 50% 110%, #EAB30818 0%, transparent 70%)" }} />
        <div className="relative max-w-lg mx-auto">
          <span className="text-[10px] font-bold tracking-[0.3em] uppercase text-yellow-500 block mb-4">Ready to get started?</span>
          <h3 className="font-playfair text-2xl sm:text-5xl font-black text-white mb-3 sm:mb-5 leading-tight">Let Us Source<br />Your Dream Car</h3>
          <p className="text-gray-400 text-sm mb-6 sm:mb-10 leading-relaxed">Tell us what you're looking for and our team handles everything — auction to delivery, fully transparent.</p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link to="/contact" className="inline-flex items-center justify-center gap-2 bg-yellow-500 hover:bg-yellow-400 active:scale-95 text-black font-bold px-7 py-3.5 rounded-xl transition-all text-sm shadow-lg shadow-yellow-500/20">
              Make an Enquiry <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/vehicles" className="inline-flex items-center justify-center gap-2 border border-white/20 hover:border-white/50 text-white px-7 py-3.5 rounded-xl transition-all text-sm font-medium hover:bg-white/5">
              Browse Available Vehicles
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
