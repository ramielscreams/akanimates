import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AlbumGallery } from "@/components/stills/album-gallery";
import { openGraph } from "@/data/site";
import { albumLabel, albumPhotos, albums, archive, getAlbum } from "@/data/stills";
import styles from "./page.module.css";

type Props = { params: Promise<{ album: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return albums.map((a) => ({ album: a.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const album = getAlbum((await params).album);
  if (!album) notFound();
  const label = albumLabel(album);
  return {
    title: label,
    description: `${label} — ${albumPhotos(album).length} automotive photographs by AK.`,
    alternates: { canonical: `/stills/${album.slug}` },
    openGraph: { ...openGraph, url: `/stills/${album.slug}`, images: [{ url: album.cover.src, width: album.cover.width, height: album.cover.height, alt: album.cover.alt }] },
  };
}

export default async function AlbumPage({ params }: Props) {
  const album = getAlbum((await params).album);
  if (!album) notFound();
  const index = albums.indexOf(album);
  const next = albums[(index + 1) % albums.length];
  const count = albumPhotos(album).length;
  const event = archive.find((item) => item.album === album.slug);

  return (
    <main id="main" tabIndex={-1} className="wrap page">
      <header className="page-header">
        {/* The breadcrumb takes the eyebrow's place, so the title sits where every interior page's title sits. */}
        <nav aria-label="Breadcrumb" className={styles.crumbs}>
          <Link href={event ? `/archive?year=${event.year}` : "/stills"} className={`label ${styles.back}`}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="1.75" />
            </svg>
            {event ? `${event.event} ${event.year}` : "Stills"}
          </Link>
        </nav>
        <h1 className="display page-title">{album.title}</h1>
        <p className="label eyebrow">
          <span className="dot-signal" aria-hidden="true" /> {[album.year, `${count} photographs`].filter(Boolean).join(" · ")}
        </p>
      </header>

      <AlbumGallery album={album} />

      <footer className="page-next">
        <span className="label">Next album</span>
        <Link href={`/stills/${next.slug}`} className="display page-next-link">
          {albumLabel(next)}
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M5 12h14m0 0-6-6m6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.75" />
          </svg>
        </Link>
      </footer>
    </main>
  );
}
