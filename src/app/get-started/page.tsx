import { HubPage } from "@/components/page/HubPage";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Get Started with Solar in Chicago",
  description: "Check your roof's solar potential, see which Illinois incentives apply to you, and compare ways to pay for a solar system.",
  path: "/get-started",
  image: "/images/photos/tile-roof-home.jpg",
});

export default function GetStartedPage() {
  return (
    <HubPage
      name="Get Started"
      path="/get-started"
      hero={{
        title: ["Thinking about solar?", "Start here."],
        intro: "See what your roof can make, what Illinois will help pay for, and how people cover the rest.",
        image: "/images/photos/tile-roof-home.jpg",
        imageAlt: "Home with solar panels on a sunny day",
      }}
      heading="Choose an option below to get started"
      cards={[
        { title: "Roof Check", href: "/roof-check", image: "/images/photos/aerial-home-pool.jpg", imageAlt: "Homes with rooftop solar seen from above", body: "Enter your address to see how much sun your roof gets.", action: "Check my roof" },
        { title: "Solar Incentives", href: "/solar-incentives", image: "/images/photos/illinois-capitol.jpg", imageAlt: "Inside the Illinois State Capitol in Springfield", body: "Illinois Shines, ComEd rebates and who qualifies.", action: "See incentives" },
        { title: "Financing", href: "/financing", image: "/images/photos/savings-calculator.jpg", imageAlt: "Calculator, glasses and a piggy bank on a desk", body: "Compare cash, loans, leases and power purchase agreements.", action: "Compare options" },
      ]}
      cta={{ title: "Ready to see your numbers?", body: "Send us a recent electric bill and we'll size a system from your real usage." }}
    />
  );
}
