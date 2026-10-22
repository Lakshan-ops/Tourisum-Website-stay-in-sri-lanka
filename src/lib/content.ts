export const business = {
  publicName: null as string | null,
  address: null as string | null,
  mapUrl: null as string | null,
  phone: null as string | null,
  email: null as string | null,
  whatsappUrl: null as string | null,
  nearbyBeachName: null as string | null,
  partnerCentreName: null as string | null,
  partnerContactUrl: null as string | null,
  bookingUrl: "https://www.booking.com/Share-j7nkdT",
  roomTypes: [] as Array<{
    id: string;
    name: string;
    occupancy: string;
    facilities: string[];
    image: {src:string;alt:string;width:number;height:number};
  }>,
  gallery: [
    {src:"/media/client/veranda.webp",alt:"The homestay veranda with wooden chairs, white columns and flowering plants",width:1477,height:1108},
    {src:"/media/client/bedroom.webp",alt:"A bedroom at the homestay with a made bed and open doors looking onto greenery",width:1280,height:960},
    {src:"/media/client/veranda-garden.webp",alt:"Another view of the homestay veranda and its small garden",width:1477,height:1108},
  ] as Array<{src:string;alt:string;width:number;height:number}>,
  checkIn: null as string | null,
  checkOut: null as string | null,
  policies: [] as string[],
  mealArrangements: null as string | null,
  yogaDetails: null as string | null,
  cyclingArrangements: null as string | null,
} as const;

export const bookingLink = business.bookingUrl;

export const navigation = [
  { href: "/", label: "Home" },
  { href: "/stay", label: "The stay" },
  { href: "/experiences", label: "Experiences" },
  { href: "/explore", label: "Explore the area" },
  { href: "/contact", label: "Contact" },
] as const;

export const experienceOptions = [
  "Traditional Sri Lankan food",
  "Yoga",
  "Village life and cycling",
  "Ayurveda referral",
];

export const media = {
  hero: { src: "/media/coast-poster.jpg", width: 1920, height: 1080, alt: "Aerial view of waves on the Sri Lankan coastline at Mirissa" },
  coast: { src: "/media/bentota-shore.jpg", width: 1920, height: 1275, alt: "Beach and coastal scenery in Bentota, Sri Lanka" },
  food: { src: "/media/client/rice-curry.webp", width: 1280, height: 853, alt: "Sri Lankan rice and curry with several side dishes" },
  foodDetail:{src:"/media/client/string-hoppers.webp",width:678,height:452,alt:"String hoppers served with accompanying dishes"},
  cycling: { src: "/media/village-cycling.jpg", width: 948, height: 634, alt: "People cycling during a community event in Sri Lanka" },
  bodhiya: { src: "/media/kalutara-bodhiya.jpg", width: 1500, height: 846, alt: "Kalutara Bodhiya in Sri Lanka" },
  yoga: { src: "/media/client/yoga.webp", width: 1200, height: 1600, alt: "An adult visitor seated with arms raised during a yoga moment on the veranda" },
  veranda:{src:"/media/client/veranda.webp",width:1477,height:1108,alt:"The homestay veranda with wooden chairs and flowering plants"},
  bedroom:{src:"/media/client/bedroom.webp",width:1280,height:960,alt:"A bedroom at the homestay with open doors facing greenery"},
  garden:{src:"/media/client/garden.webp",width:1280,height:1280,alt:"A person tending leafy plants in a garden"},
  foodFilm: { src: "/media/sri-lankan-food-film-poster.jpg", width: 1280, height: 720, alt: "Hoppers in a woven basket beside clay pots of chicken curry, pol sambol and spices" },
  pottery: { src: "/media/sri-lankan-pottery.jpg", width: 1080, height: 1080, alt: "Traditional Sri Lankan pottery" },
  palms: { src: "/media/coconut-palms.jpg", width: 1920, height: 1348, alt: "Coconut palms in Sri Lanka" },
} as const;

export const contentPreview = process.env.NODE_ENV === "development";
