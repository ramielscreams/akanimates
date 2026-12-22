import { useId } from "react";
import styles from "./monza-circuit.module.css";

/**
 * Loader artwork: one clockwise lap of the Autodromo Nazionale Monza, start/finish line on the main straight.
 * Outline: layout monza-7 (2000 to today) of github.com/julesr0y/f1-circuits-svg, CC BY 4.0, turned to Formula 1's own
 * orientation and restarted at the line (attribution: public/licenses/monza-circuit-CC-BY-4.0.txt).
 * To replace the design, swap this component in landing-loader.tsx; nothing here knows about loading.
 */
const LAP =
  "M414.8 317.7C336.3 317.9 251.9 318.1 249.5 318C245.2 317.7 244.4 316.9 243.8 311.8C243.3 307.8 242.9 306.9 241.6 306.5C240.1 306 237.9 306.6 232.4 308.9C220.4 313.9 206.4 317.5 197 318C191 318.3 160.5 318.3 154.3 318C133.6 316.9 120 311.9 106.5 300.3C92.9 288.6 82.3 271.4 76.2 251.2C73.4 241.7 71.7 232.9 66.7 202.8C65 192.5 63.1 181.1 62.4 177.5C60.6 167.7 59.8 161.8 58.2 147.9C57.4 141 56.7 134.8 56.5 134C56 131 55.3 130.5 49.6 129C46 128 44.6 127.4 43.8 126.4C43.5 126 42.7 123.7 42.1 121.2C40.5 114.4 39.5 111.4 36.2 103.3C29.2 85.9 21 68.2 13.9 54.9C10.6 48.8 10 46.8 10.3 42.7C10.7 37.6 12.5 33.4 16.2 29.1C18.8 26 20.8 24.5 24.4 22.9C26.9 21.8 28.1 21.5 41.1 19.2C48.9 17.9 61.5 15.6 69.1 14.2C85.8 11.2 95.1 10 97.6 10.6C99.6 11.1 101.1 12.3 103 15.1C103.7 16.2 109.4 24.8 115.6 34.2C132.6 59.8 138.4 68.1 148.7 82C158 94.6 163.5 101.4 170.1 108.9C175 114.3 175.2 114.5 192.9 131.5C260 195.9 274.7 210.1 279.3 214.3C280.9 215.8 284.6 219.3 287.4 222C291.2 225.6 293 227.1 294 227.4C295.7 228 298.2 227.8 302.1 226.8C304.1 226.3 306.9 225.9 310.3 225.6C315.1 225.2 315.9 225.2 318.5 225.7C325.5 227.1 329.2 229.3 334.2 234.9C338.9 240.2 341.1 241.4 346.6 241.8C348.3 241.9 381.4 242.6 420.2 243.4C580.9 246.5 608.7 247.1 611.8 247.6C618.3 248.6 623.5 251.9 626.5 256.9C628.7 260.6 629.3 262.5 629.7 267.6C630 271.3 630 272.5 629.5 274.6C628.2 281.2 625.3 287.2 620.7 293C610.9 305.4 596.5 312.2 573.4 315.5C567.8 316.3 558.2 316.9 547.7 317.1C541.1 317.3 480 317.5 414.8 317.7Z";

export function MonzaCircuit() {
  const id = useId();
  return (
    <svg className={styles.circuit} viewBox="0 0 640 329" fill="none" focusable="false" aria-hidden="true">
      <defs>
        {/* Every layer reuses this one path; pathLength makes one lap exactly 1, whatever the size. */}
        <path id={id} d={LAP} pathLength={1} />
      </defs>
      <use href={`#${id}`} className={styles.outline} />
      <path d="M414.8 307.7v20" className={styles.startLine} />
      <use href={`#${id}`} className={styles.trace} />
      <use href={`#${id}`} className={styles.marker} />
    </svg>
  );
}
