import { company } from "@/config/company";
import { isTeam } from "@/lib/auth";
import { listEnquiries, type EnquiryRow } from "@/lib/db";
import { rank, type Score } from "@/lib/score";
import { logInAction, retryAction, setStatusAction } from "./actions";

export const dynamic = "force-dynamic";
export const maxDuration = 120;

const usd = (n: number) => `${n < 0 ? "−" : ""}$${Math.abs(n).toLocaleString("en-US")}`;

function ago(date: Date) {
  const minutes = Math.max(0, Math.round((Date.now() - date.getTime()) / 60_000));
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  return hours < 48 ? `${hours} h ago` : `${Math.round(hours / 24)} days ago`;
}

const WAITING: Record<EnquiryRow["analysisState"], string> = {
  pending: "Being assessed. Refresh in a moment.",
  failed: "Could not be assessed automatically. Read it and decide.",
  skipped: "Daily assessment limit reached. Read it and decide.",
  done: "The photos or message were unclear. Read it and decide.",
};

function Card({ row, score, position }: { row: EnquiryRow; score?: Score; position?: number }) {
  const a = row.analysis;
  const sellable = a?.items.filter((i) => i.resaleUsd > 0 && i.condition !== "broken") ?? [];
  return (
    <li className="card">
      <div className="card-head">
        {position && <span className="position">{position}</span>}
        <div className="who">
          <h3>{a?.summary || row.description}</h3>
          <p>
            {row.name}, {row.zip} · {row.jobType} · {ago(row.createdAt)}
            {row.isSample && " · sample"}
          </p>
        </div>
        {score && <strong className="worth">{usd(score.worth)}</strong>}
      </div>

      {score ? (
        <p className="sum">
          Fee {usd(score.fee)}
          {score.heavyFee > 0 && ` (${usd(score.heavyFee)} for heavy items)`} + resale {usd(score.resale)} − cost {usd(score.cost)}
        </p>
      ) : (
        row.status !== "booked" && row.status !== "lost" && <p className="sum">{WAITING[row.analysisState]}</p>
      )}

      <ul className="flags">
        {a?.urgency === "today_or_tomorrow" && <li className="hot">Wants it gone today or tomorrow</li>}
        {a?.urgency === "this_week" && <li className="hot">This week</li>}
        {row.photos.length === 0 && <li>Ask for photos</li>}
        {a?.accessProblems.map((p) => <li key={p}>{p}</li>)}
        {a?.items.some((i) => i.heavyType === "refrigerant") && <li>Ask: is it empty and unplugged?</li>}
        {a?.prohibitedItems.map((p) => (
          <li key={p} className="stop">
            Not accepted: {p}
          </li>
        ))}
        {score?.tellCustomer.map((n) => (
          <li key={n} className="tell">
            Could be valuable, tell the customer first: {n}
          </li>
        ))}
      </ul>

      {sellable.length > 0 && (
        <p className="sellable">
          <b>Resell or donate:</b>{" "}
          {sellable.map((i) => `${i.quantity > 1 ? `${i.quantity} × ` : ""}${i.name} (${i.condition === "unknown" ? "condition unknown" : i.condition}, about ${usd(i.resaleUsd)})`).join(", ")}
        </p>
      )}

      {row.photos.length > 0 && (
        <div className="thumbs">
          {row.photos.map((_, i) => (
            <a key={i} href={`/api/photos/${row.id}/${i}`} target="_blank">
              {/* eslint-disable-next-line @next/next/no-img-element -- behind login, cannot use the image optimizer */}
              <img src={`/api/photos/${row.id}/${i}`} alt={`Customer photo ${i + 1}`} loading="lazy" />
            </a>
          ))}
        </div>
      )}

      {row.photoCredit && (
        <p className="credit">
          Photo: <a href={row.photoCredit.source}>{row.photoCredit.author}</a>, <a href={row.photoCredit.licenceUrl}>{row.photoCredit.licence}</a>, via Wikimedia Commons, resized
        </p>
      )}

      {a?.summary && (
        <details>
          <summary>Customer&apos;s message</summary>
          <p>{row.description}</p>
        </details>
      )}

      <div className="actions">
        <a className="primary" href={`tel:${row.phone.replace(/[^\d+]/g, "")}`}>
          Call {row.phone}
        </a>
        {!a && row.analysisState !== "pending" && (
          <form action={retryAction}>
            <input type="hidden" name="id" value={row.id} />
            <button>Assess again</button>
          </form>
        )}
        <form action={setStatusAction} className="status">
          <input type="hidden" name="id" value={row.id} />
          <label>
            Status
            <select name="status" defaultValue={row.status} key={row.status}>
              <option value="new">New</option>
              <option value="called">Called</option>
              <option value="booked">Booked</option>
              <option value="lost">Lost</option>
            </select>
          </label>
          <label>
            Final price
            <input name="finalPrice" type="number" min={0} max={100000} step={1} placeholder="If booked" defaultValue={row.finalPrice ?? ""} />
          </label>
          <button>Save</button>
        </form>
      </div>
    </li>
  );
}

export default async function TeamPage({ searchParams }: { searchParams: Promise<{ wrong?: string }> }) {
  if (!(await isTeam())) {
    const { wrong } = await searchParams;
    return (
      <main className="login">
        <h1>Team list</h1>
        <form action={logInAction}>
          <label>
            Password
            <input name="password" type="password" autoComplete="current-password" required />
          </label>
          <p className="form-message" role="alert">
            {wrong && "That password is not right."}
          </p>
          <button className="primary">Open the list</button>
        </form>
      </main>
    );
  }

  const rows = await listEnquiries();
  const closed = rows.filter((r) => r.status === "booked" || r.status === "lost");
  const { ranked, needsLook } = rank(
    rows.filter((r) => r.status === "new" || r.status === "called"),
    company.prices,
  );

  return (
    <main className="team">
      <header>
        <p className="brand">{company.name}</p>
        <h1>Who to call first</h1>
        <p className="lead">
          {ranked.length} ranked by what the job is worth.
          {needsLook.length > 0 && (
            <>
              {" "}
              <a href="#needs-look">{needsLook.length} more to read yourself</a>.
            </>
          )}
          {company.isDemo && " The sample requests are made up, but the AI assessed each one."}
          {!company.pricesConfirmed && " Prices are our estimates for Dallas until you set your own."}
        </p>
      </header>

      <section>
        <h2>Ranked</h2>
        {ranked.length === 0 && <p>No open enquiries. New ones appear here as they come in.</p>}
        <ol className="cards">
          {ranked.map((r, i) => (
            <Card key={r.id} row={r} score={r.score} position={i + 1} />
          ))}
        </ol>
      </section>
      {needsLook.length > 0 && (
        <section id="needs-look">
          <h2>Needs a look</h2>
          <ul className="cards">
            {needsLook.map((r) => (
              <Card key={r.id} row={r} />
            ))}
          </ul>
        </section>
      )}
      {closed.length > 0 && (
        <section>
          <h2>Closed</h2>
          <ul className="cards">
            {closed.map((r) => (
              <Card key={r.id} row={r} />
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}
