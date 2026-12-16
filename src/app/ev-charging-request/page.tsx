import { RequestPage } from "@/components/page/RequestPage";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "EV Charger Installation Estimate",
  description: "Tell 4A Solar about your EV, garage and electrical panel, and upload photos for an accurate home EV charger estimate in Chicago and surrounding areas.",
  path: "/ev-charging-request",
});

export default function Page() {
  return (
    <RequestPage
      form="ev"
      path="/ev-charging-request"
      name="EV charging request"
      title={["Charge at home.", "Start with a few questions."]}
      intro="Tell us about your EV, installation location and electrical setup, and upload photos for an accurate estimate."
      ready={[
        { title: "Your phone, near the panel", body: "A few photos of the panel, the meter and the garage." },
        { title: "A rough distance", body: "From your electrical panel to where the car charges." },
        { title: "Your charger model", body: "Only if you already have one." },
      ]}
    />
  );
}
