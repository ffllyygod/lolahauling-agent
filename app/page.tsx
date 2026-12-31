import type { Metadata } from "next";
import Image from "next/image";
import { company } from "@/config/company";
import { site } from "@/config/site";
import { BeforeAfter } from "./before-after";
import s from "./home.module.css";
import { QuoteForm } from "./quote-form";

export const metadata: Metadata = { description: site.description };

const page = (path: string) => company.officialSite + path;

export default function HomePage() {
  const tel = `tel:${company.phoneHref}`;
  return (
    <>
      <header className={s.top}>
        <a href="#top" className={s.name}>
          {company.name}
        </a>
        <nav aria-label="Main">
          <a href="#jobs">Our work</a>
          <a href="#services">What we take</a>
          <a href="#reviews">Reviews</a>
          <a href="#areas">Areas and hours</a>
        </nav>
        <a className={s.call} href={tel}>
          {company.phoneDisplay}
        </a>
      </header>

      <main className={s.main} id="top">
        <section className={s.hero}>
          <div className={s.heroPhoto}>
            <Image src="/lolo/driveway.webp" alt="Lolo Hauling crew member walking up to a pile of furniture, boxes and a mattress in a driveway" fill preload sizes="(min-width: 60rem) 58vw, 100vw" />
            <div className={s.heroText}>
              <h1>Junk removal in {company.city}</h1>
              <p>Send photos of what needs to go. Our family-owned crew lifts it, loads it and hauls it away.</p>
            </div>
          </div>
          <div id="quote" className={`quote ${s.quote}`}>
            <h2>Get a free quote</h2>
            <QuoteForm phoneDisplay={company.phoneDisplay} phoneHref={company.phoneHref} isDemo={company.isDemo} />
          </div>
        </section>

        <section id="jobs" className={s.work}>
          <div className={s.workText}>
            <h2>Real jobs, before and after</h2>
            <p>Drag across the photo to clear the junk. Pick another job to see more.</p>
          </div>
          <BeforeAfter jobs={site.jobs} />
        </section>

        <section id="reviews" className={s.reviews}>
          <Image src="/lolo/crew.webp" alt="Lolo Hauling crew member holding a full trash bag beside the trailer" width={1440} height={2062} sizes="100vw" className={s.reviewPhoto} />
          <div className={s.reviewText}>
            <h2>What customers say</h2>
            <blockquote className={s.leadReview}>
              <p>“{site.leadReview.text}”</p>
              <footer>{site.leadReview.name}</footer>
            </blockquote>
            {site.reviews.map((r) => (
              <blockquote key={r.name}>
                <p>“{r.text}”</p>
                <footer>{r.name}</footer>
              </blockquote>
            ))}
            <a href={site.googleReviews}>Read our Google reviews</a>
          </div>
        </section>

        <section id="services" className={s.services}>
          <h2>If it’s heavy, we carry it</h2>
          <ul>
            {site.services.map((item) => (
              <li key={item.path}>
                <a href={page(item.path)}>
                  <Image src={`/lolo/${item.photo}.webp`} alt={item.alt} width={600} height={750} sizes="(min-width: 60rem) 23vw, 48vw" />
                  {item.name}
                </a>
              </li>
            ))}
          </ul>
          <div className={s.also}>
            <p>
              We also do full cleanouts:{" "}
              {site.moreServices.map(([name, path], i) => (
                <span key={path}>
                  <a href={page(path)}>{name}</a>
                  {i < site.moreServices.length - 1 ? ", " : ". "}
                </span>
              ))}
              <a href={page(site.allServices)}>See every service</a>.
            </p>
            <p>
              <b>What we can’t take.</b> {site.notAccepted}
            </p>
          </div>
        </section>

        <section className={s.how}>
          <Image src="/lolo/trailer.webp" alt="Lolo Hauling trailer beside a cleared dumpster area" width={932} height={756} sizes="(min-width: 60rem) 50vw, 100vw" />
          <div>
            <h2>How it works</h2>
            <ol>
              {site.steps.map(([title, body]) => (
                <li key={title}>
                  <h3>{title}</h3>
                  <p>{body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="areas" className={s.areas}>
          <div>
            <h2>Where we work</h2>
            <p>
              {site.cities.map((city, i) => (
                <span key={city}>
                  {site.cityPages[city] ? <a href={page(site.cityPages[city])}>{city}</a> : city}
                  {i < site.cities.length - 1 ? ", " : " "}
                </span>
              ))}
              and nearby. Somewhere else? Send your zip code and we’ll tell you if we can help.
            </p>
            <h2>When we’re open</h2>
            <dl>
              {site.hours.map((h) => (
                <div key={h.days}>
                  <dt>{h.days}</dt>
                  <dd>{h.time}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className={s.faqs}>
            <h2>Before you book</h2>
            {site.faqs.map(([q, a]) => (
              <details key={q}>
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className={s.close}>
          <Image src="/lolo/owner.webp" alt="Lolo Hauling crew member in front of the Dallas skyline" fill sizes="100vw" />
          <div>
            <h2>Based in Dallas. Ready to load.</h2>
            <p>
              <a className={s.bigCall} href={tel}>
                Call {company.phoneDisplay}
              </a>
              <a href="#quote">Send photos for a quote</a>
            </p>
          </div>
        </section>
      </main>

      <footer className={s.foot}>
        <span>{company.name} Junk Removal</span>
        <a href={`mailto:${site.email}`}>{site.email}</a>
        <a href={page("/about-us/")}>About us</a>
        <a href={page("/privacy-policy/")}>Privacy policy</a>
      </footer>

      <div className={s.bar}>
        <a href={tel}>Call</a>
        <a href="#quote">Get a free quote</a>
      </div>
    </>
  );
}
