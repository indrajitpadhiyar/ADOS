import React, { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import gsap from "gsap";
import LocomotiveScroll from "locomotive-scroll";
import {
  CheckCircle2,
  Bell,
} from "lucide-react";
import InteractiveParticleSphere from "../components/common/InteractiveParticleSphere";
import agentImg from "../assets/agent.png";
import PlatformLogo from "../components/common/PlatformLogo";
import SeoHead from "../components/common/SeoHead";
import { STATIC_PUBLIC_ROUTES, buildBreadcrumbSchema } from "../seo/seoConfig";

export default function AgentPage() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const heroRef = useRef(null);

  useEffect(() => {
    window.scrollTo(0, 0);

    const prefersReducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    if (prefersReducedMotion) return;

    let locomotiveScroll;
    try {
      locomotiveScroll = new LocomotiveScroll({
        lenisOptions: {
          wrapper: window,
          content: document.documentElement,
          lerp: 0.08,
          duration: 1.2,
          orientation: "vertical",
          gestureOrientation: "vertical",
          smoothWheel: true,
          smoothTouch: false,
          wheelMultiplier: 1.0,
        },
      });
    } catch {
      // Fallback to CSS scroll-behavior: smooth
    }

    return () => {
      if (locomotiveScroll && typeof locomotiveScroll.destroy === "function") {
        locomotiveScroll.destroy();
      }
    };
  }, []);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    if (prefersReducedMotion || !heroRef.current) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      tl.from(".hero-badge", { y: 14, opacity: 0, duration: 0.55 })
        .from(".hero-sphere", { opacity: 0, duration: 0.45 }, "-=0.25")
        .from(".hero-heading", { y: 18, opacity: 0, duration: 0.6 }, "-=0.15")
        .from(".hero-desc", { y: 14, opacity: 0, duration: 0.55 }, "-=0.35")
        .from(".hero-notify", { y: 14, opacity: 0, duration: 0.55 }, "-=0.3")
        .from(".hero-platforms", { y: 12, opacity: 0, duration: 0.5 }, "-=0.25");
    }, heroRef);

    return () => ctx.revert();
  }, []);

  const handleNotifySubmit = (e) => {
    e.preventDefault();
    if (!email || !email.includes("@")) return;

    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setSubmitted(true);
    }, 700);
  };

  const meta = STATIC_PUBLIC_ROUTES.find((r) => r.path === "/agent");

  return (
    <div className="min-h-screen w-full bg-[#fcfcfd] text-[#111113] font-['Nunito_Sans',sans-serif] selection:bg-[#ff4a22] selection:text-white relative overflow-x-hidden flex flex-col justify-between">
      <SeoHead
        title={meta.title}
        description={meta.description}
        path="/agent"
        schemas={[
          buildBreadcrumbSchema([
            { name: "Home", url: "/" },
            { name: "Autonomous AI Agent", url: "/agent" },
          ]),
        ]}
      />
      {/* ================= MAIN COMING SOON HERO ================= */}
      <main
        ref={heroRef}
        className="relative z-20 max-w-6xl w-full mx-auto px-4 sm:px-8 pt-24 sm:pt-28 pb-10 flex-1 flex flex-col items-center text-center justify-center"
      >
        {/* Redesigned Minimal AI Release Label (No Background) */}
        <div className="hero-badge inline-flex flex-wrap items-center justify-center gap-2.5 sm:gap-3.5 py-1 font-['Outfit',sans-serif] text-sm sm:text-base md:text-lg font-bold uppercase tracking-[0.2em] text-[#111113] mb-4 sm:mb-6">
          <span className="relative flex h-2.5 w-2.5">
          </span>
          <span>ADOS Autonomous AI Agent</span>
          <span className="text-slate-300 font-light">|</span>
          <span className="text-[#ff4a22] font-extrabold">Coming Soon</span>
        </div>

        {/* ================= FULL-SIZE 3D INTERACTIVE DOTTED AI AGENT ================= */}
        <div className="relative mb-6 sm:mb-8 flex items-center justify-center w-full">
          <div className="hero-sphere relative z-10 w-full h-[400px] sm:h-[520px] md:h-[620px] lg:h-[680px]">
            <InteractiveParticleSphere imageSrc={agentImg} />
          </div>
        </div>

        {/* Headline */}
        <h1 className="hero-heading text-3xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-[#111113] max-w-3xl leading-[1.12] mb-3 sm:mb-4">
          Autonomous AI Agent is{" "}
          <span className="text-[#ff4a22]">Coming Soon</span>
        </h1>

        {/* Short Focused Subtitle */}
        <p className="hero-desc text-sm sm:text-base md:text-lg text-slate-600 max-w-xl leading-relaxed font-normal mb-8 sm:mb-10">
          Our 24/7 intelligent ad strategist is undergoing final training to execute real-time cross-channel bidding, budget reallocation, and creative fatigue prevention.
        </p>

        {/* Early Access / Notify Form */}
        <div className="hero-notify w-full max-w-md mb-10 sm:mb-12">
          <AnimatePresence mode="wait">
            {!submitted ? (
              <form
                onSubmit={handleNotifySubmit}
                className="relative flex flex-col sm:flex-row items-center gap-2 p-1.5 sm:p-2 rounded-2xl sm:rounded-full bg-white border border-slate-200 shadow-md focus-within:border-[#ff4a22] focus-within:ring-2 focus-within:ring-[#ff4a22]/15 transition-all"
              >
                <div className="flex items-center gap-2.5 px-4 w-full sm:w-auto flex-1">
                  <Bell className="w-4 h-4 text-slate-400 shrink-0" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your work email"
                    className="w-full bg-transparent text-sm text-slate-900 placeholder-slate-400 focus:outline-none py-2.5"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full sm:w-auto px-6 py-3 rounded-xl sm:rounded-full bg-[#111113] hover:bg-black text-white text-xs sm:text-sm font-bold tracking-wide transition-all duration-200 shadow-sm hover:shadow-md hover:scale-[1.02] active:scale-[0.98] cursor-pointer shrink-0 disabled:opacity-60"
                >
                  {loading ? "Saving..." : "Notify Me"}
                </button>
              </form>
            ) : (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="p-4 sm:p-5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 flex items-center justify-center gap-3 shadow-xs"
              >
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                <span className="text-xs sm:text-sm font-semibold">
                  You're on the priority waitlist! We'll notify you when the agent goes live.
                </span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Supported Platforms at Launch */}
        <div className="hero-platforms flex flex-col items-center gap-3 pt-2">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
            Supported Ad Platforms At Launch
          </span>
          <div className="flex flex-wrap items-center justify-center gap-2">
            {[
              { id: "meta", label: "Meta Ads" },
              { id: "google", label: "Google Ads" },
              { id: "amazon", label: "Amazon DSP" },
              { id: "youtube", label: "YouTube" },
              { id: "linkedin", label: "LinkedIn" },
              { id: "pinterest", label: "Pinterest" },
              { id: "snapchat", label: "Snapchat" },
            ].map((platform) => (
              <div
                key={platform.id}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-slate-200/90 shadow-2xs hover:border-slate-300 transition-colors"
              >
                <PlatformLogo platform={platform.id} size="xs" />
                <span className="text-xs font-bold text-slate-700">{platform.label}</span>
              </div>
            ))}
          </div>
        </div>
      </main>

      {/* ================= CLEAN WHITE FOOTER ================= */}
      <footer className="relative z-20 border-t border-slate-200/80 bg-white/60 backdrop-blur-md py-6 max-w-7xl mx-auto w-full px-6 sm:px-10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
        <div className="flex items-center gap-2">
          <span>© {new Date().getFullYear()} ADOS · Powered by IDR TECH.</span>
        </div>

        <div className="flex flex-wrap items-center gap-4 sm:gap-6">
          <Link to="/support" className="hover:text-black transition-colors font-medium">
            Support
          </Link>
          <Link to="/contact" className="hover:text-black transition-colors font-medium">
            Contact
          </Link>
          <Link to="/privacy-policy" className="hover:text-black transition-colors">
            Privacy Policy
          </Link>
          <Link to="/terms" className="hover:text-black transition-colors">
            Terms of Service
          </Link>
          <Link to="/" className="text-[#ff4a22] hover:underline font-semibold">
            Return to Home
          </Link>
        </div>
      </footer>
    </div>
  );
}
