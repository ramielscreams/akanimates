import styles from "./loading.module.css";

// Shown only while a route segment streams; never held for a minimum duration.
// Not a <main>: the page's own <main id="main"> may already be in the document.
export default function Loading() {
  return (
    <div className={styles.page}>
      <span className={styles.bar} role="status">
        <span className="sr-only">Loading</span>
      </span>
    </div>
  );
}
