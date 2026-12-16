import { BookingCalendar } from "@/components/BookingCalendar";
import { RequestPage } from "@/components/page/RequestPage";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Book a Free Solar Consultation",
  description: "Pick a time for a free, no-pressure solar consultation with a NABCEP-certified engineer — by phone, video or an in-person site visit anywhere in Chicagoland.",
  path: "/book",
  image: "/images/photos/crew-lifting-panel.jpg",
});

export default function BookPage() {
  return (
    <RequestPage
      path="/book"
      name="Book a consultation"
      title={["Book a time.", "We'll keep it simple."]}
      intro="Choose a phone call, a video call or a site visit. It's free, and you'll talk directly with our NABCEP-certified team."
      ready={[
        { title: "Your electric bills", body: "Twelve months is ideal. One recent bill is fine." },
        { title: "Your roof and electrical panel", body: "We'll look at direction, shading, roof age and panel space." },
        { title: "Questions about cost", body: "We'll explain Illinois Shines, ComEd rebates and financing." },
      ]}
    >
      <BookingCalendar />
    </RequestPage>
  );
}
