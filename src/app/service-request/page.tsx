import { RequestPage } from "@/components/page/RequestPage";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Solar Service Request",
  description: "Request service for a solar system that has stopped reporting, shows an error code or is producing less than it should. 4A Solar works on systems from any installer.",
  path: "/service-request",
});

export default function Page() {
  return (
    <RequestPage
      form="service"
      path="/service-request"
      name="Service request"
      title={["Something not right?", "Let's fix it."]}
      intro="Tell us what your system is doing and we'll help you get it resolved. We work on systems from any installer."
      ready={[
        { title: "The error code or message", body: "It shows on the inverter screen or in your monitoring app." },
        { title: "Your inverter brand", body: "Look for the name on the box next to your meter or panel." },
        { title: "A photo or screenshot", body: "Take photos from the ground. Please stay off the roof." },
      ]}
    />
  );
}
