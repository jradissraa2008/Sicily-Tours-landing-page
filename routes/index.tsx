import { useEffect, useState, type FormEvent } from "react";
import { useMutation } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { submitTourEnquiry } from "@/lib/enquiries.functions";
import { tourEnquirySchema } from "@/lib/enquiries";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Check,
  Clock3,
  Compass,
  Leaf,
  MapPin,
  Menu,
  Users,
  X,
} from "lucide-react";

const tours = [
  {
    id: "etna",
    number: "01",
    name: "Etna at first light",
    shortName: "Etna at first light",
    category: "Volcano & vineyards",
    image: "/images/etna-summit-tour.webp",
    alt: "Hikers walking along a volcanic ridge on Mount Etna",
    description:
      "Walk otherworldly lava fields, take in the island from above, then slow down over a local vineyard lunch.",
    duration: "Full day · 8 hours",
    group: "Small group",
    price: 129,
  },
  {
    id: "taormina",
    number: "02",
    name: "Taormina, slowly",
    shortName: "Taormina, slowly",
    category: "History & coastline",
    image: "/images/taormina-coast-tour.webp",
    alt: "The ancient theatre of Taormina overlooking the sea and Mount Etna",
    description:
      "Ancient stories, hidden lanes and that impossible blue. See the icon, then discover the quiet corners around it.",
    duration: "Full day · 7 hours",
    group: "Small group",
    price: 149,
  },
  {
    id: "siracusa",
    number: "03",
    name: "A taste of Siracusa",
    shortName: "A taste of Siracusa",
    category: "Food & local life",
    image: "/images/syracuse-food-tour.webp",
    alt: "A table of Sicilian dishes, local wine and citrus by the sea",
    description:
      "Market stalls, family recipes and a table worth lingering at. Come curious. Leave with a new favourite flavour.",
    duration: "Half day · 4 hours",
    group: "Small group",
    price: 119,
  },
] as const;

type TourId = (typeof tours)[number]["id"] | "custom";

const navItems = [
  { label: "Our tours", href: "#tours" },
  { label: "Why us", href: "#why-us" },
  { label: "Prices", href: "#prices" },
  { label: "Contact", href: "#contact" },
];

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Sicily Tours | Small-group tours from Catania" },
      {
        name: "description",
        content:
          "Discover Mount Etna, Taormina and Siracusa through thoughtful small-group tours led with a local perspective.",
      },
      { property: "og:title", content: "Sicily Tours | The island, up close" },
      {
        property: "og:description",
        content:
          "Small-group Sicilian experiences, from Etna's lava fields to Taormina's coastline and Siracusa's table.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "TouristAttraction",
          name: "Sicily Tours",
          description: "Thoughtful small-group tours of Mount Etna, Taormina and Siracusa from Catania, Sicily.",
          url: "https://sicilytours.example.com/",
          telephone: "+39 095 123 4567",
          address: {
            "@type": "PostalAddress",
            streetAddress: "Via Etnea 300",
            addressLocality: "Catania",
            addressRegion: "Sicily",
            postalCode: "95131",
            addressCountry: "IT",
          },
          areaServed: {
            "@type": "Place",
            name: "Sicily, Italy",
          },
          offers: {
            "@type": "Offer",
            priceCurrency: "EUR",
            priceRange: "€119–€149",
          },
        }),
      },
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Organization",
          name: "Sicily Tours",
          url: "https://sicilytours.example.com/",
          logo: "/favicon.svg",
          sameAs: [],
        }),
      },
    ],
  }),
  component: Index,
});

function Brand() {
  return (
    <a
      href="#top"
      className="group inline-flex items-baseline gap-2"
      aria-label="Sicily Tours, back to top"
    >
      <span className="font-display text-[2rem] leading-none tracking-[-0.04em]">Sicily</span>
      <span className="text-[0.62rem] font-semibold tracking-[0.28em]">TOURS</span>
    </a>
  );
}

function Index() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [selectedTour, setSelectedTour] = useState<TourId>("etna");
  const [submitted, setSubmitted] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const sendEnquiry = useServerFn(submitTourEnquiry);
  const enquiryMutation = useMutation({ mutationFn: sendEnquiry });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const chooseTour = (tour: TourId) => {
    setSelectedTour(tour);
    document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const parsed = tourEnquirySchema.safeParse(Object.fromEntries(new FormData(form).entries()));

    if (!parsed.success) {
      setSubmitted(false);
      const errors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        if (issue.path.length > 0) errors[issue.path[0] as string] = issue.message;
      }
      setFieldErrors(errors);
      const firstInvalid = parsed.error.issues[0]?.path[0] as string | undefined;
      if (firstInvalid) {
        document.querySelector<HTMLInputElement | HTMLTextAreaElement>(`[name="${firstInvalid}"]`)?.focus();
      }
      return;
    }

    setFieldErrors({});
    setFormError(null);
    setSubmitted(false);
    enquiryMutation.mutate(
      { data: parsed.data },
      {
        onSuccess: (result) => {
          if (!result.ok) {
            setFormError(result.error);
            return;
          }
          form.reset();
          setSelectedTour("etna");
          setSubmitted(true);
        },
        onError: () => setFormError("We couldn’t send your enquiry. Please try again."),
      },
    );
  };

  const lightHeader = !scrolled && !menuOpen;

  return (
    <main id="top" className="min-w-0 overflow-clip bg-background text-foreground">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-background focus:border focus:border-foreground focus:rounded"
      >
        Skip to main content
      </a>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
          lightHeader
            ? "bg-transparent text-hero-foreground"
            : "border-b border-border/70 bg-background/95 text-foreground shadow-sm backdrop-blur-xl"
        }`}
      >
        <div className="mx-auto flex h-20 max-w-[1440px] items-center justify-between px-5 sm:px-8 lg:h-24 lg:px-12">
          <Brand />

          <nav className="hidden items-center gap-8 lg:flex" aria-label="Main navigation">
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="text-xs font-medium tracking-[0.08em] opacity-85 transition-opacity hover:opacity-100"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <a
            href="#contact"
            className="hidden items-center gap-2 rounded-full bg-primary px-5 py-3 text-xs font-semibold text-primary-foreground transition-transform hover:-translate-y-0.5 sm:inline-flex"
          >
            Plan your day <ArrowUpRight className="size-4" aria-hidden="true" />
          </a>

          <button
            type="button"
            className="inline-flex size-11 items-center justify-center rounded-full border border-current/25 sm:hidden"
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>

        {menuOpen && (
          <nav
            id="mobile-navigation"
            aria-label="Mobile navigation"
            className="border-t border-border bg-background px-5 pb-8 pt-4 text-foreground shadow-xl sm:hidden"
          >
            <div className="flex flex-col">
              {navItems.map((item, index) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center justify-between border-b border-border py-4 font-display text-3xl"
                >
                  {item.label}
                  <span className="font-sans text-[0.65rem] tracking-widest text-muted-foreground">
                    0{index + 1}
                  </span>
                </a>
              ))}
            </div>
            <a
              href="#contact"
              onClick={() => setMenuOpen(false)}
              className="mt-6 flex items-center justify-center gap-2 rounded-full bg-primary px-5 py-4 text-sm font-semibold text-primary-foreground"
            >
              Plan your day <ArrowRight className="size-4" />
            </a>
          </nav>
        )}
      </header>

      <section id="main-content" className="relative flex min-h-[760px] items-end text-hero-foreground sm:min-h-[820px] lg:min-h-screen" aria-label="Hero">
        <img
          src="/images/catania-etna-hero.webp"
          alt="Catania's baroque rooftops beneath Mount Etna at golden hour"
          className="absolute inset-0 size-full object-cover object-[58%_center]"
          fetchPriority="high"
          loading="eager"
        />
        <div className="absolute inset-0 bg-[var(--gradient-hero)]" />
        <div className="absolute inset-x-0 top-0 h-40 bg-[var(--gradient-header)]" />

        <div className="relative mx-auto w-full max-w-[1440px] px-5 pb-10 pt-36 sm:px-8 sm:pb-12 lg:px-12 lg:pb-14">
          <div className="mb-8 flex items-center gap-3 text-[0.65rem] font-semibold tracking-[0.22em] sm:mb-10">
            <span className="h-px w-10 bg-current opacity-70" />
            CATANIA · SICILY · 37.5° N
          </div>

          <div className="grid items-end gap-10 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-16">
            <div>
              <h1 className="max-w-4xl font-display text-[clamp(4.2rem,12vw,9.5rem)] font-medium leading-[0.76] tracking-[-0.055em]">
                The island,
                <span className="mt-[0.12em] block font-light italic">up close.</span>
              </h1>
              <p className="mt-8 max-w-lg text-sm leading-7 text-hero-foreground/85 sm:text-base">
                Volcanic mornings. Baroque afternoons. Dinners that last a little longer. Thoughtful
                tours for people who want to feel Sicily, not just see it.
              </p>
              <div className="mt-8 flex flex-col gap-3 min-[420px]:flex-row">
                <a
                  href="#tours"
                  className="inline-flex items-center justify-center gap-3 rounded-full bg-primary px-6 py-4 text-sm font-semibold text-primary-foreground transition-transform hover:-translate-y-0.5"
                >
                  Find your tour <ArrowDown className="size-4" aria-hidden="true" />
                </a>
                <a
                  href="#why-us"
                  className="inline-flex items-center justify-center gap-3 rounded-full border border-hero-foreground/45 bg-hero-foreground/5 px-6 py-4 text-sm font-medium backdrop-blur-sm transition-colors hover:bg-hero-foreground/15"
                >
                  Why travel with us
                </a>
              </div>
            </div>

            <a
              href="#etna-card"
              className="group hidden border-t border-hero-foreground/40 pt-5 lg:block"
              aria-label="Discover our signature Etna tour"
            >
              <div className="flex items-start justify-between gap-5">
                <div>
                  <p className="text-[0.6rem] font-semibold tracking-[0.22em] text-hero-foreground/70">
                    SIGNATURE EXPERIENCE
                  </p>
                  <p className="mt-3 font-display text-3xl italic">Etna at first light</p>
                  <p className="mt-2 text-xs text-hero-foreground/75">
                    A full day above the ordinary · from €129
                  </p>
                </div>
                <span className="flex size-11 shrink-0 items-center justify-center rounded-full border border-hero-foreground/45 transition-colors group-hover:bg-hero-foreground group-hover:text-foreground">
                  <ArrowUpRight className="size-4" />
                </span>
              </div>
            </a>
          </div>
        </div>
      </section>

      <div className="border-b border-border bg-sun">
        <div className="mx-auto grid max-w-[1440px] grid-cols-2 px-5 sm:px-8 lg:grid-cols-4 lg:px-12">
          {["Local perspective", "Small groups", "Thoughtful routes", "Made to remember"].map(
            (item, index) => (
              <div
                key={item}
                className={`flex items-center gap-3 py-5 text-[0.65rem] font-semibold uppercase tracking-[0.12em] ${
                  index % 2 === 1 ? "border-l border-foreground/15 pl-5" : ""
                } ${index > 1 ? "border-t border-foreground/15 lg:border-t-0" : ""} ${
                  index === 2 ? "lg:border-l lg:pl-5" : ""
                } ${index === 3 ? "lg:pl-5" : ""}`}
              >
                <span className="text-[0.55rem] opacity-55">0{index + 1}</span>
                {item}
              </div>
            ),
          )}
        </div>
      </div>

      <section id="why-us" className="scroll-mt-20 px-5 py-20 sm:px-8 sm:py-28 lg:px-12 lg:py-36" aria-labelledby="why-us-heading">
        <div className="mx-auto grid max-w-[1340px] gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-24">
          <div>
            <p className="section-kicker">THE SICILY WE KNOW</p>
            <h2 id="why-us-heading" className="mt-5 font-display text-5xl leading-[0.98] tracking-[-0.035em] sm:text-6xl lg:text-7xl">
              Go beyond
              <span className="block italic text-primary">the obvious.</span>
            </h2>
          </div>
          <div className="lg:pt-12">
            <p className="max-w-2xl font-display text-3xl leading-[1.16] sm:text-4xl">
              The best days here aren’t rushed. They’re built around a good story, a beautiful
              detour and something delicious at the end.
            </p>
            <div className="mt-10 grid gap-8 border-t border-border pt-8 sm:grid-cols-3">
              <div>
                <Compass className="size-5 text-primary" strokeWidth={1.5} />
                <h3 className="mt-4 text-sm font-semibold">Routes with a point of view</h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  The landmarks matter. So do the places between them.
                </p>
              </div>
              <div>
                <Users className="size-5 text-primary" strokeWidth={1.5} />
                <h3 className="mt-4 text-sm font-semibold">Room to actually connect</h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  Ask questions, take the photo, enjoy one more stop.
                </p>
              </div>
              <div>
                <Leaf className="size-5 text-primary" strokeWidth={1.5} />
                <h3 className="mt-4 text-sm font-semibold">A slower kind of luxury</h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  Less ticking boxes. More moments you’ll bring home.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section
        id="tours"
        className="scroll-mt-20 bg-secondary px-5 py-20 sm:px-8 sm:py-28 lg:px-12 lg:py-32"
        aria-labelledby="tours-heading"
      >
        <div className="mx-auto max-w-[1340px]">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="section-kicker">PICK YOUR PACE</p>
              <h2 id="tours-heading" className="mt-5 font-display text-5xl leading-[0.95] tracking-[-0.04em] sm:text-7xl">
                Three ways to
                <span className="block italic">meet Sicily.</span>
              </h2>
            </div>
            <p className="max-w-xs text-sm leading-6 text-muted-foreground sm:pb-2 sm:text-right">
              Different landscapes. The same care in every detail. Which one sounds like you?
            </p>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3 lg:mt-16 lg:gap-8">
            {tours.map((tour) => (
              <article key={tour.id} id={`${tour.id}-card`} className="group scroll-mt-28">
                <div className="relative aspect-[4/4.6] overflow-hidden rounded-[1.25rem] bg-muted">
                  <img
                    src={tour.image}
                    alt={tour.alt}
                    loading="lazy"
                    className="size-full object-cover transition-transform duration-700 group-hover:scale-[1.035]"
                  />
                  <div className="absolute inset-x-0 top-0 flex items-center justify-between p-4 text-hero-foreground">
                    <span className="rounded-full bg-foreground/35 px-3 py-2 text-[0.6rem] font-semibold tracking-[0.14em] backdrop-blur-md">
                      {tour.number} · {tour.category.toUpperCase()}
                    </span>
                  </div>
                  <div className="absolute inset-x-0 bottom-0 bg-[var(--gradient-card)] px-5 pb-5 pt-20 text-hero-foreground">
                    <div className="flex items-center gap-4 text-[0.65rem] text-hero-foreground/85">
                      <span className="inline-flex items-center gap-1.5">
                        <Clock3 className="size-3.5" />
                        {tour.duration}
                      </span>
                    </div>
                    <h3 className="mt-2 font-display text-4xl leading-none tracking-[-0.03em]">
                      {tour.name}
                    </h3>
                  </div>
                </div>
                <div className="px-1 pt-5">
                  <p className="text-sm leading-6 text-muted-foreground">{tour.description}</p>
                  <div className="mt-5 flex items-center justify-between border-t border-border pt-4">
                    <p className="text-xs text-muted-foreground">
                      From{" "}
                      <span className="ml-1 font-display text-3xl text-foreground">
                        €{tour.price}
                      </span>{" "}
                      <span className="text-[0.65rem]">/ person</span>
                    </p>
                    <button
                      type="button"
                      onClick={() => chooseTour(tour.id)}
                      className="flex size-11 shrink-0 items-center justify-center rounded-full border border-foreground/25 transition-colors hover:bg-foreground hover:text-background"
                      aria-label={`Enquire about ${tour.name}`}
                    >
                      <ArrowUpRight className="size-4" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section
        id="prices"
        className="scroll-mt-20 bg-earth px-5 py-20 text-earth-foreground sm:px-8 sm:py-28 lg:px-12 lg:py-32"
        aria-labelledby="prices-heading"
      >
        <div className="mx-auto grid max-w-[1340px] gap-12 lg:grid-cols-[0.72fr_1.28fr] lg:gap-24">
          <div>
            <p className="section-kicker text-earth-foreground/60">SIMPLE FROM THE START</p>
              <h2 id="prices-heading" className="mt-5 font-display text-5xl leading-[0.96] tracking-[-0.04em] sm:text-6xl lg:text-7xl">
              Your day,
              <span className="block italic text-sun">all in.</span>
            </h2>
            <p className="mt-6 max-w-sm text-sm leading-7 text-earth-foreground/70">
              Choose the experience that fits your trip. Every price below is per person, with the
              day’s core experience included.
            </p>
            <div className="mt-8 flex items-center gap-3 text-xs text-earth-foreground/70">
              <MapPin className="size-4 text-sun" /> Experiences begin in Catania
            </div>
          </div>

          <div className="border-t border-earth-foreground/20">
            {tours.map((tour) => (
              <div
                key={tour.id}
                className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 border-b border-earth-foreground/20 py-6 sm:grid-cols-[minmax(0,1fr)_140px_auto] sm:gap-8"
              >
                <div className="min-w-0">
                  <p className="text-[0.6rem] tracking-[0.18em] text-earth-foreground/50">
                    {tour.number} · {tour.category.toUpperCase()}
                  </p>
                  <h3 className="mt-2 font-display text-3xl sm:text-4xl">{tour.name}</h3>
                  <p className="mt-2 text-xs text-earth-foreground/60 sm:hidden">{tour.duration}</p>
                </div>
                <p className="hidden text-xs text-earth-foreground/60 sm:block">{tour.duration}</p>
                <div className="text-right">
                  <p className="font-display text-4xl text-sun">€{tour.price}</p>
                  <button
                    type="button"
                    onClick={() => chooseTour(tour.id)}
                    className="mt-1 inline-flex items-center gap-1 text-[0.65rem] font-semibold text-earth-foreground underline decoration-earth-foreground/35 underline-offset-4 transition-colors hover:text-sun"
                  >
                    Enquire <ArrowUpRight className="size-3" />
                  </button>
                </div>
              </div>
            ))}
            <p className="mt-5 text-xs leading-5 text-earth-foreground/55">
              Have something else in mind? Tell us what you love and we’ll shape a custom day around
              it.
            </p>
          </div>
        </div>
      </section>

      <section
        id="contact"
        className="scroll-mt-20 bg-background px-5 py-20 sm:px-8 sm:py-28 lg:px-12 lg:py-32"
        aria-labelledby="contact-heading"
      >
        <div className="mx-auto grid max-w-[1340px] overflow-hidden rounded-[1.5rem] bg-card shadow-[var(--shadow-panel)] lg:grid-cols-[0.82fr_1.18fr]">
          <div className="relative min-h-[360px] overflow-hidden bg-primary p-7 text-primary-foreground sm:p-10 lg:min-h-full lg:p-12">
            <div className="relative z-10 flex h-full flex-col">
              <p className="section-kicker text-primary-foreground/65">START A CONVERSATION</p>
              <h2 id="contact-heading" className="mt-5 font-display text-5xl leading-[0.95] tracking-[-0.04em] sm:text-6xl">
                Tell us what
                <span className="block italic">you’re dreaming of.</span>
              </h2>
              <p className="mt-6 max-w-sm text-sm leading-7 text-primary-foreground/80">
                A volcano, a coastline, a long lunch — or all three. Share a few details and let’s
                start planning your Sicily.
              </p>
              <div className="mt-auto hidden pt-16 lg:block">
                <div className="border-t border-primary-foreground/25 pt-5 text-xs leading-6 text-primary-foreground/70">
                  Based in Catania.
                  <br />
                  Curious about the whole island.
                </div>
              </div>
            </div>
            <div className="pointer-events-none absolute -bottom-24 -right-20 size-72 rounded-full border border-primary-foreground/20" />
            <div className="pointer-events-none absolute -bottom-12 -right-8 size-48 rounded-full border border-primary-foreground/20" />
          </div>

            <form
              onSubmit={handleSubmit}
              onChange={() => {
                if (Object.keys(fieldErrors).length > 0) setFieldErrors({});
              }}
              className="relative p-6 sm:p-10 lg:p-12"
            >
            <label className="absolute -left-[9999px]" aria-hidden="true">
              Leave this field empty
              <input name="trap" type="text" tabIndex={-1} autoComplete="off" />
            </label>

            {submitted && (
              <div
                role="status"
                className="mb-6 flex items-start gap-3 rounded-xl border border-primary/25 bg-primary/5 p-4 text-sm leading-6"
              >
                <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                  <Check className="size-3.5" />
                </span>
                <p>
                  <strong className="font-semibold">
                    Thank you — your enquiry has been saved.
                  </strong>
                  <br />
                  We’ve received your details and your Sicily plans are officially in motion.
                </p>
              </div>
            )}
            {formError && (
              <p
                role="alert"
                className="mb-6 rounded-xl border border-destructive/25 bg-destructive/5 p-4 text-sm text-destructive"
              >
                {formError}
              </p>
            )}

            <div className="grid gap-5 sm:grid-cols-2">
              <label className="form-label">
                Your name
                <input
                  name="name"
                  type="text"
                  autoComplete="name"
                  required
                  minLength={2}
                  maxLength={100}
                  placeholder="Sofia Rossi"
                  aria-invalid={fieldErrors.name ? true : undefined}
                  aria-describedby={fieldErrors.name ? "name-error" : undefined}
                  className="form-input"
                />
                {fieldErrors.name && (
                  <span id="name-error" role="alert" className="text-xs font-normal text-destructive">
                    {fieldErrors.name}
                  </span>
                )}
              </label>
              <label className="form-label">
                Email address
                <input
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  maxLength={255}
                  placeholder="sofia@example.com"
                  aria-invalid={fieldErrors.email ? true : undefined}
                  aria-describedby={fieldErrors.email ? "email-error" : undefined}
                  className="form-input"
                />
                {fieldErrors.email && (
                  <span id="email-error" role="alert" className="text-xs font-normal text-destructive">
                    {fieldErrors.email}
                  </span>
                )}
              </label>
              <label className="form-label">
                Preferred date <span className="font-normal text-muted-foreground">(optional)</span>
                <input name="preferredDate" type="date" className="form-input" />
              </label>
              <label className="form-label">
                Number of guests
                <input
                  name="guests"
                  type="number"
                  min={1}
                  max={20}
                  defaultValue={2}
                  required
                  aria-invalid={fieldErrors.guests ? true : undefined}
                  aria-describedby={fieldErrors.guests ? "guests-error" : undefined}
                  className="form-input"
                />
                {fieldErrors.guests && (
                  <span id="guests-error" role="alert" className="text-xs font-normal text-destructive">
                    {fieldErrors.guests}
                  </span>
                )}
              </label>
            </div>

            <fieldset className="mt-7">
              <legend className="text-xs font-semibold">What are you interested in?</legend>
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {tours.map((tour) => (
                  <label
                    key={tour.id}
                    className={`flex cursor-pointer items-center justify-between rounded-xl border px-4 py-3 text-xs transition-colors ${selectedTour === tour.id ? "border-primary bg-primary/5 text-foreground" : "border-border text-muted-foreground hover:border-primary/50"}`}
                  >
                    <span className="inline-flex items-center gap-2">
                      <input
                        type="radio"
                        name="tour"
                        value={tour.id}
                        checked={selectedTour === tour.id}
                        onChange={() => setSelectedTour(tour.id)}
                        className="size-3.5 accent-primary"
                      />
                      {tour.shortName}
                    </span>
                    <span>€{tour.price}</span>
                  </label>
                ))}
                <label
                  className={`flex cursor-pointer items-center gap-2 rounded-xl border px-4 py-3 text-xs transition-colors sm:col-span-2 ${selectedTour === "custom" ? "border-primary bg-primary/5 text-foreground" : "border-border text-muted-foreground hover:border-primary/50"}`}
                >
                  <input
                    type="radio"
                    name="tour"
                    value="custom"
                    checked={selectedTour === "custom"}
                    onChange={() => setSelectedTour("custom")}
                    className="size-3.5 accent-primary"
                  />
                  Something custom — let’s talk it through
                </label>
              </div>
            </fieldset>

            <label className="form-label mt-6">
              Anything we should know?{" "}
              <span className="font-normal text-muted-foreground">(optional)</span>
              <textarea
                name="message"
                rows={4}
                maxLength={1500}
                placeholder="Tell us about your trip, your pace, or the thing you absolutely don’t want to miss…"
                aria-invalid={fieldErrors.message ? true : undefined}
                aria-describedby={fieldErrors.message ? "message-error" : undefined}
                className="form-input resize-none"
              />
              {fieldErrors.message && (
                <span id="message-error" role="alert" className="text-xs font-normal text-destructive">
                  {fieldErrors.message}
                </span>
              )}
            </label>

            <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="max-w-xs text-[0.65rem] leading-5 text-muted-foreground">
                By sending this form, you agree to be contacted about your enquiry.
              </p>
              <button
                type="submit"
                disabled={enquiryMutation.isPending}
                className="inline-flex shrink-0 items-center justify-center gap-3 rounded-full bg-foreground px-6 py-4 text-sm font-semibold text-background transition-transform hover:-translate-y-0.5 disabled:cursor-wait disabled:opacity-60"
              >
                {enquiryMutation.isPending ? "Sending…" : "Send my enquiry"}{" "}
                <ArrowUpRight className="size-4" />
              </button>
            </div>
          </form>
        </div>
      </section>

      <footer className="border-t border-border px-5 py-10 sm:px-8 lg:px-12">
        <div className="mx-auto flex max-w-[1340px] flex-col gap-8 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Brand />
            <p className="mt-4 max-w-xs text-xs leading-6 text-muted-foreground">
              A local perspective. A slower pace.
              <br />A Sicily that stays with you.
            </p>
          </div>
          <div className="flex flex-col gap-4 sm:items-end">
            <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs">
              {navItems.map((item) => (
                <a key={item.href} href={item.href} className="hover:text-primary">
                  {item.label}
                </a>
              ))}
            </div>
            <p className="text-[0.65rem] text-muted-foreground">
              © {new Date().getFullYear()} Sicily Tours · Catania, Italy
            </p>
          </div>
        </div>
      </footer>
    </main>
  );
}
