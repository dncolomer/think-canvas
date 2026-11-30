/** System stills ported from ILE MAGI. Used on the Think Canvas sidebar. */

export const FALLBACK_AESTHETIC_IMAGES = [
  "/aesthetics/architecture/HHfAOzYWYAAhCDa.jpeg",
  "/aesthetics/Greco-futurism/HHnTrjJbQAAOz7K.jpeg",
  "/aesthetics/galactic-stoneworks/HHjOxLWXMAEFcn0.jpeg",
  "/aesthetics/lunar/HE2xzURWUAAd6N2.jpeg",
  "/aesthetics/piotr-binkowski/HGHQJOtWgAAOGtm.jpeg",
] as const;

export const SYSTEM_AESTHETIC_IMAGES = [
  "/aesthetics/architecture/HHfAOzYWYAAhCDa.jpeg",
  "/aesthetics/Greco-futurism/HH_5mXSXcAE-2Z_.jpeg",
  "/aesthetics/Greco-futurism/HH_5mXVWsAIIZRl.jpeg",
  "/aesthetics/Greco-futurism/HH_5mXWX0AA66-E.jpeg",
  "/aesthetics/Greco-futurism/HH_5mXdWsAAXax4.jpeg",
  "/aesthetics/Greco-futurism/HH_tnSba0AAGxOF.jpeg",
  "/aesthetics/Greco-futurism/HH_toqAbwAAKiMu.jpeg",
  "/aesthetics/Greco-futurism/HHnTrf2acAA1Juo.jpeg",
  "/aesthetics/Greco-futurism/HHnTrgVaQAAP-_3.jpeg",
  "/aesthetics/Greco-futurism/HHnTrjJbQAAOz7K.jpeg",
  "/aesthetics/Greco-futurism/HHnTrlMaAAAg_4I.jpeg",
  "/aesthetics/Greco-futurism/HIBtZPpWcAACYTz.jpeg",
  "/aesthetics/galactic-stoneworks/HH-rSf2bUAAy30f.jpeg",
  "/aesthetics/galactic-stoneworks/HH611QUbYAAOvrQ.jpeg",
  "/aesthetics/galactic-stoneworks/HH_oB2CbYAA_g2r.jpeg",
  "/aesthetics/galactic-stoneworks/HHfsZ58W4AAcVHT.jpeg",
  "/aesthetics/galactic-stoneworks/HHj-HSaXgAUK9UV.jpeg",
  "/aesthetics/galactic-stoneworks/HHjOxLWXMAEFcn0.jpeg",
  "/aesthetics/galactic-stoneworks/HHpCr91aoAAVXmd.jpeg",
  "/aesthetics/galactic-stoneworks/HICAGgcaMAAKHXr.jpeg",
  "/aesthetics/lunar/HE2xzURWUAAd6N2.jpeg",
  "/aesthetics/piotr-binkowski/HF-EhUVWEAA5if8.jpeg",
  "/aesthetics/piotr-binkowski/HF0aS-wWQAAv3Jj.jpeg",
  "/aesthetics/piotr-binkowski/HF4WSpPWIAAe0iD.jpeg",
  "/aesthetics/piotr-binkowski/HF9M6VnbcAA4U-h.jpeg",
  "/aesthetics/piotr-binkowski/HFqZHfCWMAAnAAA.jpeg",
  "/aesthetics/piotr-binkowski/HFvJQ7Ta8AArf5R.jpeg",
  "/aesthetics/piotr-binkowski/HFvnuvVbQAA2SDn.jpeg",
  "/aesthetics/piotr-binkowski/HGCA0zubAAEX0no.jpeg",
  "/aesthetics/piotr-binkowski/HGDMJJrW4AA7PJn.jpeg",
  "/aesthetics/piotr-binkowski/HGEyY6eXYAEG6n5.jpeg",
  "/aesthetics/piotr-binkowski/HGG93FKWcAA3LgA.jpeg",
  "/aesthetics/piotr-binkowski/HGGzQt4XwAAyUsf.jpeg",
  "/aesthetics/piotr-binkowski/HGHQJOtWgAAOGtm.jpeg",
  "/aesthetics/piotr-binkowski/HGKAWi6WgAAV7wr.jpeg",
  "/aesthetics/piotr-binkowski/HGbluisWAAAJ0Ph.jpeg",
] as const;

/** Stable per-id pick — same image on server and client. */
export function aestheticImageForId(
  id: string,
  images: readonly string[] = SYSTEM_AESTHETIC_IMAGES,
): string {
  const pool = images.length > 0 ? images : FALLBACK_AESTHETIC_IMAGES;
  let hash = 0;
  for (let i = 0; i < id.length; i += 1) {
    hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
  }
  return pool[hash % pool.length] ?? FALLBACK_AESTHETIC_IMAGES[0];
}

export function nextAestheticImage(
  current: string | null | undefined,
  images: readonly string[] = SYSTEM_AESTHETIC_IMAGES,
): string {
  const pool = images.length > 0 ? images : FALLBACK_AESTHETIC_IMAGES;
  const at = pool.indexOf(String(current || "").trim());
  return pool[(at + 1) % pool.length] ?? pool[0]!;
}
