import "./globals.css";

export const metadata = {
  title: "Bees & Buzz | Unisex Salon & Academy — Itahari, Sunsari",
  description: "Best unisex salon & beauty training academy in Itahari, Sunsari. Expert haircuts, beard grooming, hair coloring, facials, bridal makeup & certified salon courses.",
  keywords: [
    "unisex salon Itahari",
    "barber shop near me Sunsari",
    "best haircut in Itahari",
    "salon training institute Koshi Nepal",
    "bridal makeup Itahari",
    "salon course in Sunsari",
    "best salon in Koshi Province",
    "hair styling academy Itahari",
    "makeup artist Sunsari",
    "mens hair cutting Itahari",
    "beauty parlour in Itahari",
    "hair coloring Sunsari",
    "barbershop in Itahari Sunsari",
    "professional beauty course Koshi",
    "certified barber course Nepal",
    "facials and skin care Itahari",
    "Bees and Buzz",
    "Bees & Buzz Unisex Salon Academy"
  ],
  authors: [{ name: "Bees & Buzz Team" }],
  robots: "index, follow",
  openGraph: {
    title: "Bees & Buzz | Unisex Salon & Academy — Itahari, Nepal",
    description: "Premier unisex salon and professional beauty training academy in Itahari, Sunsari District. Haircuts, coloring, facials, bridal makeup & certified courses.",
    url: "https://beesandbuzz.com",
    siteName: "Bees & Buzz Unisex Salon Academy",
    locale: "en_NP",
    type: "website",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        {children}
      </body>
    </html>
  );
}
