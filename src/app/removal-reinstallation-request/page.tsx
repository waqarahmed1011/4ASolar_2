import { RequestPage } from "@/components/page/RequestPage";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Solar Panel Removal & Reinstallation Request",
  description: "Request a quote to remove and reinstall your solar panels for a new roof or repair. 4A Solar coordinates with your roofer in Chicago and surrounding areas.",
  path: "/removal-reinstallation-request",
});

export default function Page() {
  return (
    <RequestPage
      form="removal"
      path="/removal-reinstallation-request"
      name="Removal & reinstallation request"
      title={["New roof?", "We'll move the panels."]}
      intro="Tell us about your panels and your roofing plans. Complete details and documents help us quote faster."
      ready={[
        { title: "Your roofing dates", body: "Even a rough month helps us plan." },
        { title: "The number of panels", body: "A count from the ground or from your app is fine." },
        { title: "Original plans or contract", body: "Optional, but they speed up the quote." },
      ]}
    />
  );
}
