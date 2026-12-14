import type { Metadata } from "next";

const SITE_NAME = "New Malden Little League Archive";
const BASE_URL = "https://www.nmllarchive.co.uk";

type PublicPageMetadataInput = {
  title: string;
  description: string;
  path: `/${string}`;
};

/** Keep canonical, Open Graph and X/Twitter metadata aligned per public page. */
export function publicPageMetadata({ title, description, path }: PublicPageMetadataInput): Metadata {
  const fullTitle = `${title} | ${SITE_NAME}`;
  const url = `${BASE_URL}${path === "/" ? "" : path}`;

  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      locale: "en_GB",
      siteName: SITE_NAME,
      title: fullTitle,
      description,
      url,
      images: [
        {
          url: `${BASE_URL}/opengraph-image`,
          width: 1200,
          height: 630,
          alt: "New Malden Little League Archive — 50 years of community football history",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [`${BASE_URL}/opengraph-image`],
    },
  };
}
