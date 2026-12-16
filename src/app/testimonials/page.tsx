import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { ContactSection } from "@/components/ContactSection";
import { ReviewPlatforms } from "@/components/ReviewPlatforms";
import { PageHero, CTABand } from "@/components/page/blocks";
import { Reveal, SplitHeading } from "@/components/motion/Reveal";
import { pageMetadata, JsonLd, breadcrumbJsonLd } from "@/lib/seo";
import { REVIEWS, REVIEW_GROUP_LABELS, type ReviewGroup } from "@/content/reviews";
import Link from "next/link";
import { YELP_REVIEWS, YELP_REVIEW_TOTAL, TOP_YELP } from "@/content/yelpReviews";

export const metadata = pageMetadata({
  title: "Testimonials & Reviews — What Clients Say About 4A Solar",
  description:
    "Read what homeowners, businesses, former students and fellow engineers say about the team behind 4A Solar: 100+ systems installed, five stars from every customer.",
  path: "/testimonials",
  image: "/images/photos/gable-roof-solar.jpg",
});

const GROUPS: ReviewGroup[] = ["customer", "industry", "engineering"];

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter((w) => /^[A-Z]/.test(w))
    .slice(0, 2)
    .map((w) => w[0])
    .join("");
}

export default function TestimonialsPage() {
  const featured = REVIEWS.filter((r) => r.featured);
  const lastGroup = GROUPS.findLast((g) => REVIEWS.some((r) => r.group === g && !r.featured));
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Testimonials", path: "/testimonials" }])} />
      <SiteHeader />
      <main id="main">
        <PageHero
          eyebrow="Testimonials"
          title={["Five stars from", "every customer."]}
          intro="For 15+ years, homeowners, businesses, students and fellow engineers have trusted the team behind 4A Solar, including 62 Yelp reviews from our earlier work in San Diego. Here's what they say, in their own words."
          image="/images/photos/gable-roof-solar.jpg"
          imageAlt="Solar panels under a blue sky"
          crumbs={[{ name: "Testimonials", href: "/testimonials" }]}
        />

        <section style={{ background: "#ffffff", padding: "56px 0", borderBottom: "1px solid rgba(31,30,30,0.06)" }}>
          <div className="wrap rating-bar">
            <div className="rating-score">
              <span className="rating-num">5.0</span>
              <span>
                <span style={{ color: "#FF5938", fontSize: 22, letterSpacing: 2 }} aria-hidden="true">★★★★★</span>
                <span style={{ display: "block", fontSize: 14, color: "#9f908d" }}>100% five-star customer satisfaction</span>
              </span>
            </div>
            <ReviewPlatforms />
          </div>
        </section>

        <section className="section" style={{ background: "#eee8e2" }}>
          <div className="wrap">
            <p className="eyebrow" style={{ marginBottom: 16 }}>Featured</p>
            <SplitHeading
              className="h-section"
              lines={[
                <span key="a" style={{ color: "#1f1e1e" }}>The reviews</span>,
                <span key="b" style={{ color: "#9f908d" }}>that say it best.</span>,
              ]}
            />
            <div className="even-2 featured-grid">
              {featured.map((r, i) => (
                <Reveal key={r.name} delay={(i % 2) * 0.08} className="card-soft featured-review">
                  <figure>
                    <span className="quote-mark" aria-hidden="true">&ldquo;</span>
                    <blockquote className="featured-quote">{r.quote}</blockquote>
                    <figcaption className="review-who">
                      <span className="review-avatar" aria-hidden="true">{initials(r.name)}</span>
                      <span>
                        <span className="review-name">{r.name}</span>
                        <span className="review-meta">{r.context}</span>
                      </span>
                    </figcaption>
                  </figure>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <section className="section" style={{ background: "#ffffff" }} aria-labelledby="yelp-h">
          <div className="wrap">
            <div className="yelp-head">
              <div>
                <p className="eyebrow" style={{ marginBottom: 16 }}>Reviews on Yelp</p>
                <h2 id="yelp-h" className="h-section">
                  <span style={{ color: "#1f1e1e", display: "block" }}>From our</span>
                  <span style={{ color: "#9f908d", display: "block" }}>solar installs.</span>
                </h2>
              </div>
              <div className="yelp-stat">
                <span className="yelp-num">{YELP_REVIEW_TOTAL}</span>
                <span>
                  <span style={{ color: "#FF5938", letterSpacing: 2 }} aria-hidden="true">★★★★★</span>
                  <span style={{ display: "block", fontSize: 14, color: "#6b6462", marginTop: 4, maxWidth: 280 }}>
                    Yelp reviews from our team&rsquo;s earlier work in San Diego.
                  </span>
                </span>
              </div>
            </div>
            <div className="even-2" style={{ marginTop: 44 }}>
              {TOP_YELP.map((n) => YELP_REVIEWS.find((r) => r.name === n)!).map((r, i) => (
                <Reveal key={`${r.name}-${r.date}`} delay={(i % 2) * 0.06} className="card-soft review-card">
                  <figure>
                    <div className="yelp-top">
                      <span style={{ color: "#FF5938", letterSpacing: 2 }} aria-hidden="true">★★★★★</span>
                      <span className="yelp-pill">Yelp</span>
                    </div>
                    <p className="yelp-highlight">{r.highlight}</p>
                    <blockquote style={{ fontSize: 15.5, lineHeight: 1.65, color: "#3d3a39", marginTop: 10 }}>&ldquo;{r.quote}&rdquo;</blockquote>
                    <figcaption className="review-who">
                      <span className="review-avatar" aria-hidden="true">{initials(r.name.replace(/[^A-Za-z ]/g, " "))}</span>
                      <span>
                        <span className="review-name">{r.name}</span>
                        <span className="review-meta">{r.location} · {r.date}</span>
                      </span>
                    </figcaption>
                  </figure>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {GROUPS.map((g, gi) => {
          const list = REVIEWS.filter((r) => r.group === g && !r.featured);
          if (!list.length) return null;
          return (
            <section key={g} className="section" style={{ background: gi % 2 ? "#ffffff" : "#eee8e2", paddingTop: 80, paddingBottom: 80 }}>
              <div className="wrap">
                <h2 className="h-section" style={{ color: "#1f1e1e", marginBottom: 36 }}>
                  {REVIEW_GROUP_LABELS[g]}<span style={{ color: "#9f908d" }}>.</span>
                </h2>
                <div className="even-2">
                  {list.map((r, i) => (
                    <Reveal key={r.name} delay={(i % 2) * 0.06} className="card-soft review-card">
                      <figure>
                        <span style={{ color: "#FF5938", letterSpacing: 2 }} aria-hidden="true">★★★★★</span>
                        <blockquote style={{ fontSize: 16, lineHeight: 1.65, color: "#3d3a39", marginTop: 12 }}>&ldquo;{r.quote}&rdquo;</blockquote>
                        <figcaption className="review-who">
                          <span className="review-avatar" aria-hidden="true">{initials(r.name)}</span>
                          <span>
                            <span className="review-name">{r.name}</span>
                            <span className="review-meta">{r.title} · {r.context}</span>
                          </span>
                        </figcaption>
                      </figure>
                    </Reveal>
                  ))}
                </div>
                {g === lastGroup && (
                  <div style={{ display: "flex", justifyContent: "center", marginTop: 40 }}>
                    <Link href="/testimonials/all" className="virya-btn-ghost">View all reviews →</Link>
                  </div>
                )}
              </div>
            </section>
          );
        })}

        <section style={{ background: "#ffffff", paddingTop: 96 }}>
          <CTABand title="Join our five-star customers." body="Get a free, no-pressure solar consultation with our team." />
        </section>
        <ContactSection />
      </main>
      <SiteFooter />
      <style>{`
        .rating-bar { display: flex; align-items: center; justify-content: space-between; gap: 24px; flex-wrap: wrap; }
        .rating-score { display: flex; align-items: center; gap: 18px; }
        .rating-num { font-size: 64px; letter-spacing: -0.03em; line-height: 1; color: #1f1e1e; }
        .featured-grid { margin-top: 48px; }
        .featured-review figure { padding: clamp(28px, 3.5vw, 44px); height: 100%; display: flex; flex-direction: column; }
        .quote-mark { font-size: 80px; line-height: 0.6; color: #FF5938; height: 34px; display: block; }
        .featured-quote { font-size: 18px; line-height: 1.6; color: #3d3a39; flex: 1; }
        .review-who { display: flex; align-items: center; gap: 14px; margin-top: 26px; }
        .review-avatar { width: 44px; height: 44px; border-radius: 50%; display: grid; place-items: center; background: linear-gradient(135deg, #FF5938, #08426E); color: #fff; font-size: 15px; flex-shrink: 0; }
        .review-name { display: block; color: #1f1e1e; font-size: 16px; }
        .review-meta { display: block; color: #9f908d; font-size: 13.5px; margin-top: 2px; }
        .review-card figure { padding: clamp(26px, 2.6vw, 36px); height: 100%; display: flex; flex-direction: column; }
        .review-card blockquote { flex: 1; }
        .yelp-head { display: flex; justify-content: space-between; align-items: flex-end; gap: 32px; flex-wrap: wrap; }
        .yelp-stat { display: flex; align-items: center; gap: 16px; }
        .yelp-num { font-size: 64px; line-height: 1; letter-spacing: -0.03em; color: #1f1e1e; }
        .yelp-top { display: flex; justify-content: space-between; align-items: center; }
        .yelp-pill { font-size: 12px; letter-spacing: 0.06em; color: #d32323; border: 1px solid rgba(211,35,35,0.3); border-radius: 999px; padding: 3px 10px; }
        .yelp-highlight { font-size: 19px; line-height: 1.4; color: #1f1e1e; margin-top: 14px; letter-spacing: -0.01em; }
      `}</style>
    </>
  );
}
