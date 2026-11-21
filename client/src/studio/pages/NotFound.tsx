import React from "react";
import { Link } from "wouter";
import StudioPage from "../StudioPage";
import { Mark } from "../Mark";

export default function NotFound() {
  return (
    <StudioPage>
      <section className="s-wrap flex min-h-[80svh] flex-col justify-center pt-[var(--nav-h)]">
        <p className="s-mono s-muted">Page not found</p>
        <h1 className="s-display s-title mt-4">
          That square is <Mark>empty</Mark>.
        </h1>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/" className="s-pill s-pill--solid">
            Back to home
          </Link>
          <Link href="/all-projects" className="s-pill">
            All projects
          </Link>
        </div>
      </section>
    </StudioPage>
  );
}
