// components/showcaseItems.ts

export type ShowcaseItem = {
  id: number;
  title: string;
  subtitle: string;
  cta: string;
  image: string;
};

export const SHOWCASE_ITEMS: ShowcaseItem[] = [
  {
    id: 1,
    title: "Minimal Necklace",
    subtitle: "Timeless Jewelry",
    cta: "Try On This Style ↯",
    image: "/images/jewelry-1.jpg",
  },
  {
    id: 2,
    title: "Elegant Bracelet",
    subtitle: "Luxury Details",
    cta: "Try On This Style ↯",
    image: "/images/jewelry-2.jpg",
  },
  {
    id: 3,
    title: "Street Hoodie",
    subtitle: "Urban Everyday",
    cta: "Try On This Style ↯",
    image: "/images/fashion-1.jpg",
  },
  {
    id: 4,
    title: "Golden Ring",
    subtitle: "Shine Brighter",
    cta: "Try On This Style ↯",
    image: "/images/ring-1.jpg",
  },
  {
    id: 5,
    title: "White Sneakers",
    subtitle: "Move in Style",
    cta: "Try On This Style ↯",
    image: "/images/shoes-1.jpg",
  },
  {
    id: 6,
    title: "Smart Watch",
    subtitle: "Move in Style",
    cta: "Try On This Style ↯",
    image: "/images/smartwatch-1.jpg",
  },
];
