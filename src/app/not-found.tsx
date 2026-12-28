import Link from "next/link";

export default function NotFound() {
  return (
    <div className="page">
      <section className="band page-top">
        <div className="wrap">
          <p className="eyebrow">Page not found</p>
          <h1 className="h1">There is no light on here.</h1>
          <p className="contact-actions">
            <Link className="btn b-amb" href="/">
              <span>Back to the home page</span>
            </Link>
          </p>
        </div>
      </section>
    </div>
  );
}
