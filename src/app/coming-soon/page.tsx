import type { Metadata } from "next";
import "./coming-soon.css";

export const metadata: Metadata = {
  title: "Coming Soon · Soul Explorer",
  robots: { index: false },
};

export default function ComingSoonPage() {
  return (
    <div className="cs-wrap">
      <div className="cs-card">
        <h1 className="cs-title">
          Your Reading &amp; Session is
          <span className="script">
            Coming Soon
            <svg className="cs-underline" viewBox="0 0 180 14" fill="none" aria-hidden="true">
              <path
                d="M2 8C30 2 60 12 90 6C120 0 150 10 178 5"
                stroke="var(--lavender-deep)"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
            </svg>
          </span>
        </h1>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          className="cs-illustration"
          src="/assets/coming-soon.png"
          alt="A journal page: a QHHT soul-reading card resting on a lavender envelope, beside a handwritten note from Alex promising a new door is opening soon."
        />
        <a className="btn btn-primary cs-email" href="mailto:alex@soul-explorer.com">
          Write to me · alex@soul-explorer.com
        </a>
      </div>
    </div>
  );
}
