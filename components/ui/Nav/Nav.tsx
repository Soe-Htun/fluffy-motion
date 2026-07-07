import Button from "@/components/ui/Button";
import styles from "./Nav.module.scss";

const LINKS = ["Home", "Collection", "Roadmap", "FAQ"];

// Decorative top nav — links don't navigate but carry hover/focus states.
export default function Nav() {
  return (
    <header className={styles.nav}>
      <a className={styles.brand} href="#hero">
        <span className={styles.brandMark} aria-hidden="true" />
        Fluffy<span className={styles.brandAccent}>Friends</span>
      </a>

      <nav className={styles.links} aria-label="Primary">
        {LINKS.map((link) => (
          <a key={link} href="#collection" className={styles.link}>
            {link}
          </a>
        ))}
      </nav>

      <Button variant="primary" className={styles.cta}>
        Connect
      </Button>
    </header>
  );
}
