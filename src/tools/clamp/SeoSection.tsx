import { Link } from "react-router-dom";
import { ArrowLeftRight, ArrowRight, Code2, Maximize2, Monitor, Sliders, Type } from "lucide-react";

interface CrossLinkItem {
  id: string;
  href: string;
  title: string;
  cta: string;
  icon: "scale" | "pairing" | "units";
  isLive: boolean;
}

const CROSS_LINKS: CrossLinkItem[] = [
  {
    id: "type-scale",
    href: "/type-scale",
    title: "Need the whole scale first? Try Type Scale Generator",
    cta: "Open Type Scale Generator",
    icon: "scale",
    isLive: true,
  },
  {
    id: "font-pairing-generator",
    href: "/font-pairing-generator",
    title: "Need fonts to go with the sizes? Try Font Pairing Generator",
    cta: "Open Font Pairing Generator",
    icon: "pairing",
    isLive: true,
  },
  {
    id: "unit-converter",
    href: "/unit-converter",
    title: "Need px in rem first? Try CSS Unit Converter",
    cta: "Open CSS Unit Converter",
    icon: "units",
    isLive: true,
  },
];

export default function SeoSection() {
  const visibleLinks = CROSS_LINKS.filter((item) => item.isLive);

  return (
    <section className="w-full max-w-5xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-16">
      {/* SECTION 1: H2 Headlines that fit every screen, automatically */}
      <div className="rounded-2xl bg-[#F4F2EC] border border-[#E5E1D6] p-6 sm:p-10 space-y-6">
        <div className="max-w-3xl space-y-3">
          <div className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1 text-xs font-bold text-[#176E64] border border-[#E5E1D6]">
            <span>Fluid Responsive Typography</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0B0B0D]">
            Headlines that fit every screen, automatically
          </h2>
          <p className="text-sm sm:text-base text-[#4F4E55] leading-relaxed">
            Pick your smallest readable font size on mobile, your full impact headline size on
            desktop, and the viewport widths where scaling begins and ends. CSS clamp() handles
            smooth interpolation across every tablet, laptop, and split-screen browser window
            between them with one CSS declaration.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-2xl bg-white border border-[#E5E1D6] p-5 space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-[#176E64]">
              Exact Linear Maths
            </p>
            <p className="text-sm font-bold text-[#0B0B0D]">rem + vw interpolation</p>
            <p className="text-xs text-[#4F4E55] leading-relaxed">
              Calculates exact slope and base offset relative to your chosen root size (16px
              default) so zoom accessibility keeps working.
            </p>
          </div>
          <div className="rounded-2xl bg-white border border-[#E5E1D6] p-5 space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-[#176E64]">
              Zero Guesswork
            </p>
            <p className="text-sm font-bold text-[#0B0B0D]">Multi-width live preview</p>
            <p className="text-xs text-[#4F4E55] leading-relaxed">
              Verify exact pixel values on phones, midpoint tablets, desktops, and any width via the
              live scrubber slider.
            </p>
          </div>
          <div className="rounded-2xl bg-white border border-[#E5E1D6] p-5 space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-[#176E64]">
              Copy Ready
            </p>
            <p className="text-sm font-bold text-[#0B0B0D]">Full CSS or value only</p>
            <p className="text-xs text-[#4F4E55] leading-relaxed">
              Grab the full font-size rule or just clamp(...) for CSS custom properties and
              Tailwind utilities.
            </p>
          </div>
        </div>
      </div>

      {/* SECTION 2: H2 Why fluid sizes beat breakpoint jumps */}
      <div className="space-y-8">
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0B0B0D]">
            Why fluid sizes beat breakpoint jumps
          </h2>
          <p className="text-sm sm:text-base text-[#4F4E55] leading-relaxed">
            Continuous scaling avoids awkward headline wrapping at intermediate window sizes.
          </p>
        </div>

        {/* 3 Short Points Required by Prompt */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="rounded-2xl border border-[#E5E1D6] bg-white p-6 space-y-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EBF7F5] text-[#176E64]">
              <Maximize2 className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="text-lg font-bold text-[#0B0B0D]">
              No sudden size jumps at breakpoints
            </h3>
            <p className="text-xs sm:text-sm text-[#4F4E55] leading-relaxed">
              Headlines grow gently pixel by pixel instead of snapping abruptly between mobile,
              tablet, and desktop media queries.
            </p>
          </div>

          <div className="rounded-2xl border border-[#E5E1D6] bg-white p-6 space-y-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EBF7F5] text-[#176E64]">
              <Code2 className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="text-lg font-bold text-[#0B0B0D]">
              One line of CSS instead of three media queries
            </h3>
            <p className="text-xs sm:text-sm text-[#4F4E55] leading-relaxed">
              Keep stylesheets crisp and maintainable with a single clamp() declaration rather than
              scattering @media overrides everywhere.
            </p>
          </div>

          <div className="rounded-2xl border border-[#E5E1D6] bg-white p-6 space-y-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EBF7F5] text-[#176E64]">
              <Monitor className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="text-lg font-bold text-[#0B0B0D]">
              Readable on the in-between screens nobody tests
            </h3>
            <p className="text-xs sm:text-sm text-[#4F4E55] leading-relaxed">
              Half-screen browser windows, small Chromebooks, and foldable phones receive a properly
              proportioned size automatically.
            </p>
          </div>
        </div>
      </div>

      {/* CROSS-LINKS (Live Tools Only) */}
      {visibleLinks.length > 0 && (
        <div className="space-y-4">
          <p className="text-xs font-bold uppercase tracking-wider text-[#4F4E55] text-center">
            More Free Client-Side Tools
          </p>
          <div className="grid grid-cols-1 max-w-xl mx-auto gap-4">
            {visibleLinks.map((link) => (
              <Link
                key={link.id}
                to={link.href}
                className="group rounded-2xl border border-[#E5E1D6] bg-[#F4F2EC] hover:bg-[#EBF7F5] hover:border-[#176E64]/40 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#176E64]"
              >
                <div className="flex items-center gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#176E64] border border-[#E5E1D6]">
                    {link.icon === "scale" ? (
                      <Type className="h-5 w-5" aria-hidden="true" />
                    ) : link.icon === "units" ? (
                      <ArrowLeftRight className="h-5 w-5" aria-hidden="true" />
                    ) : (
                      <Sliders className="h-5 w-5" aria-hidden="true" />
                    )}
                  </div>
                  <h3 className="text-sm sm:text-base font-bold text-[#0B0B0D] group-hover:text-[#176E64] transition-colors">
                    {link.title}
                  </h3>
                </div>
                <span className="shrink-0 inline-flex items-center gap-1.5 text-xs font-bold text-[#176E64]">
                  <span>{link.cta}</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
