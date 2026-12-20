import styles from "./loading.module.css";

// Shown only while a route segment streams; never held for a minimum duration.
export default function Loading() {
  return (
    <main id="main" tabIndex={-1} className={styles.page}>
      <span className={styles.bar} role="status">
        <span className="sr-only">Loading</span>
      </span>
    </main>
  );
}
