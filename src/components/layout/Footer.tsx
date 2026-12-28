import { Logo } from "@/components/brand/Logo";
import { site } from "@/content/site";

export function Footer() {
  return (
    <footer className="site-f">
      <div className="wrap top">
        <Logo variant="lockup" color="#F5F3ED" role="img" aria-label="ATHAR أثر" />
        <p className="tagline">Purpose in every beam.</p>
      </div>
      <div className="wrap bot rule-in">
        <span>
          © 2026 {site.name}. {site.city}.
        </span>
        <a href={site.url}>{site.url.replace("https://", "")}</a>
      </div>
    </footer>
  );
}
