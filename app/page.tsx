import { company } from "@/config/company";
import { QuoteForm } from "./quote-form";

export default function QuotePage() {
  return (
    <main className="quote">
      <header>
        <p className="brand">{company.name}</p>
        <h1>Show us what needs to go</h1>
        <p className="lead">Add a few photos and we can size up the job before we call. Serving {company.city}.</p>
      </header>
      <QuoteForm phoneDisplay={company.phoneDisplay} phoneHref={company.phoneHref} isDemo={company.isDemo} />
    </main>
  );
}
