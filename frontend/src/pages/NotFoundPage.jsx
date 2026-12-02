import React from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Compass } from "lucide-react";
import SeoHead from "../components/common/SeoHead";
import Footer from "../components/layout/Footer";

export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-[#f8f9fb] text-gray-900 pt-24 flex flex-col justify-between">
      <SeoHead
        title="404 Page Not Found | ADOS"
        description="The page you requested on ADOS could not be found."
        path="/404"
        noindex
      />

      <main className="max-w-3xl mx-auto px-6 py-20 text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-50 text-orange-700 text-xs font-semibold uppercase tracking-wider mb-5 border border-orange-200">
          <Compass className="w-3.5 h-3.5" />
          404 Error
        </div>
        <h1 className="text-4xl sm:text-5xl font-extrabold text-gray-950 mb-4">
          Page Not Found
        </h1>
        <p className="text-lg text-gray-600 mb-10">
          We couldn&apos;t find the page you were looking for. Explore our live advertising analytics pages below.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3 mb-10">
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-semibold transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Go to Homepage
          </Link>
          <Link
            to="/features"
            className="px-5 py-3 rounded-xl bg-white border border-gray-200 hover:border-gray-300 text-gray-800 font-semibold transition-colors"
          >
            Features
          </Link>
          <Link
            to="/platforms"
            className="px-5 py-3 rounded-xl bg-white border border-gray-200 hover:border-gray-300 text-gray-800 font-semibold transition-colors"
          >
            Platforms
          </Link>
          <Link
            to="/blog"
            className="px-5 py-3 rounded-xl bg-white border border-gray-200 hover:border-gray-300 text-gray-800 font-semibold transition-colors"
          >
            Blog
          </Link>
        </div>
      </main>

      <Footer />
    </div>
  );
}
