import React, { useState } from "react";
import { PERSON } from "./data";
import { Mark } from "./Mark";

/** Contact, kept to one action: write an email (or copy the address). */
export default function YourMove() {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(PERSON.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${PERSON.email}`;
    }
  };

  return (
    <section id="contact" className="s-section s-band s-band--end" aria-labelledby="move-title">
      <div className="s-wrap">
        <div className="s-mast">
          <span className="s-mono">Contact</span>
        </div>

        <div className="cta">
          <div>
            <h2 id="move-title" className="s-display s-title">
              Your <Mark>move</Mark>.
            </h2>
            <p className="s-lede mt-3">Freelance, full-time, or a rough idea. Every note gets a reply.</p>
          </div>
          <div className="cta-actions">
            <a className="cta-email" href={`mailto:${PERSON.email}`}>
              {PERSON.email}
            </a>
            <button type="button" onClick={copy} className="s-pill h-10" aria-label="Copy email address">
              {copied ? "Copied ✓" : "Copy"}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
