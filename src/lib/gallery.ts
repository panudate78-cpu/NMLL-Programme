/** A tile in the curated homepage/gallery showcase. */
export type GalleryItem = {
  src: string;
  alt: string;
  wide?: boolean;
  fit?: string;
  caption?: string;
};

/**
 * The club's finals-day showcase — real photographs from public/gallery,
 * hand-curated with name-free alts and layout flags. Shown on the homepage
 * and the /gallery page; everything else in the gallery comes from
 * admin-uploaded photographs marked "Future Public Archive".
 */
export const GALLERY: GalleryItem[] = [
  {
    src: "/gallery/finals-day-02.webp",
    alt: "Teams and families gather on the pitch as the finals day presentations get under way",
    wide: true,
  },
  {
    src: "/gallery/finals-day-01.webp",
    alt: "Players in light blue collect certificates and trophies at the finals day presentation",
  },
  {
    src: "/gallery/finals-day-03.webp",
    alt: "A young team in green shows off their trophies at finals day",
  },
  {
    src: "/gallery/finals-day-05.webp",
    alt: "A navy and yellow kit team poses with their trophies and goalkeeper",
  },
  {
    src: "/gallery/finals-day-07.webp",
    alt: "A runners-up trophy on the grass, engraved Junior Plate 25/26",
    fit: "object-bottom",
  },
  {
    src: "/gallery/finals-day-09.webp",
    alt: "Players in navy and yellow stand with their trophies beside an orange-shirted goalkeeper",
  },
  {
    src: "/gallery/finals-day-15.webp",
    alt: "Spectators watch the finals day presentations from the edge of the pitch",
    wide: true,
  },
  {
    src: "/gallery/finals-day-10.webp",
    alt: "Players in maroon lift a shield trophy in celebration beneath the league gazebo",
  },
  {
    src: "/gallery/finals-day-11.webp",
    alt: "Young players in blue and black stripes line up with their trophies",
  },
  {
    src: "/gallery/finals-day-12.webp",
    alt: "A maroon team lines up holding trophies as the presentation is announced",
  },
  {
    src: "/gallery/finals-day-13.webp",
    alt: "Families stand and applaud while players sit on the grass with their trophies",
  },
  {
    src: "/gallery/finals-day-14.webp",
    alt: "A player in maroon raises two trophies in celebration as team-mates gather round",
  },
  {
    src: "/gallery/finals-day-16.webp",
    alt: "Players in light blue sit on the grass applauding",
  },
];
