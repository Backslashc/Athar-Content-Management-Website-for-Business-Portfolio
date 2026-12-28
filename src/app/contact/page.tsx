import type { Metadata } from "next";
import { Pattern } from "@/components/brand/Pattern";
import { site, socials } from "@/content/site";

export const metadata: Metadata = { title: "Contact" };

export default function ContactPage() {
  return (
    <div className="page">
      <section className="band amber contact page-top">
        <Pattern />
        <div className="wrap g2">
          <div>
            <p className="eyebrow">Contact</p>
            <h1 className="h1">The impact of considered light.</h1>
            <p className="contact-lead">Tell us what your space should become.</p>
            <div className="contact-actions">
              <a className="btn b-ch" href={`mailto:${site.email}?subject=Project%20enquiry`}>
                <span>Email ATHAR</span> <b aria-hidden="true">→</b>
              </a>
              <a className="btn b-ch" href={site.phones[0].href}>
                <span>Call us</span>
              </a>
            </div>
          </div>
          <dl>
            <div>
              <dt>Office</dt>
              <dd>{site.address}</dd>
            </div>
            <div>
              <dt>Phone</dt>
              <dd>
                <a href={site.phones[0].href}>{site.phones[0].label}</a> or{" "}
                <a href={site.phones[1].href}>{site.phones[1].label}</a>
              </dd>
            </div>
            <div>
              <dt>Email</dt>
              <dd>
                <a href={`mailto:${site.email}`}>{site.email}</a>
              </dd>
            </div>
            <div>
              <dt>Follow</dt>
              <dd className="soc">
                {socials.map(({ label, href }) => (
                  <a key={label} href={href} target="_blank" rel="noopener">
                    {label}
                  </a>
                ))}
              </dd>
            </div>
          </dl>
        </div>
      </section>
    </div>
  );
}
