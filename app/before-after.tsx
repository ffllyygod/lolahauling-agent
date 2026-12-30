"use client";

import Image from "next/image";
import { useState, type CSSProperties } from "react";
import s from "./home.module.css";

export function BeforeAfter({ jobs }: { jobs: { name: string; photo: string }[] }) {
  const [job, setJob] = useState(jobs[0]);
  const [at, setAt] = useState(50);
  const image = (when: "before" | "after") => (
    <Image key={job.photo + when} src={`/lolo/${job.photo}-${when}.webp`} alt={`${job.name} ${when} the pickup`} fill sizes="(min-width: 60rem) 45vw, 100vw" />
  );
  return (
    <div className={s.compareWrap}>
      <div className={s.compare} style={{ "--at": `${at}%` } as CSSProperties}>
        {image("after")}
        <div className={s.before}>{image("before")}</div>
        <span className={s.tagBefore}>Before</span>
        <span className={s.tagAfter}>After</span>
        <span className={s.handle} aria-hidden="true" />
        <input type="range" min={0} max={100} value={at} onChange={(e) => setAt(Number(e.target.value))} aria-label={`${job.name}: drag to compare before and after`} />
      </div>
      <div className={s.jobs} role="group" aria-label="Choose a job">
        {jobs.map((j) => (
          <button
            key={j.photo}
            type="button"
            aria-pressed={j === job}
            onClick={() => {
              setJob(j);
              setAt(50);
            }}
          >
            <Image src={`/lolo/${j.photo}-before.webp`} alt="" width={72} height={72} />
            {j.name}
          </button>
        ))}
      </div>
    </div>
  );
}
