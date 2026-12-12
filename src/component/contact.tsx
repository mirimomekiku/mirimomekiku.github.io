import { ArrowUpRight } from "lucide-react";
import { CV_URL, EMAIL, GITHUB, LINKEDIN } from "../lib/contact";

export function Contact() {
  return (
    <section className="contact blob" aria-labelledby="contact-title">
      <h2 id="contact-title" className="display">Work with me</h2>
      <p>
        Open to conversations about mobile, web and backend work. Email is the quickest way to reach me.
      </p>
      <p className="contact-actions">
        <a className="btn btn-dark" href={`mailto:${EMAIL}`}>
          Email <ArrowUpRight size={14} />
        </a>
        <a className="btn btn-light" href={CV_URL} target="_blank" rel="noreferrer">
          CV (PDF) <ArrowUpRight size={14} />
        </a>
        <a className="btn btn-light" href={LINKEDIN} target="_blank" rel="noreferrer">
          LinkedIn <ArrowUpRight size={14} />
        </a>
        <a className="btn btn-light" href={GITHUB} target="_blank" rel="noreferrer">
          GitHub <ArrowUpRight size={14} />
        </a>
      </p>
    </section>
  );
}
