import { HubPage } from "@/components/page/HubPage";
import { pageMetadata } from "@/lib/seo";
import { SITE } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Contact 4A Solar",
  description: "Request a quote, get service on an existing system, ask about EV charging or panel removal, or book a free consultation with 4A Solar in Chicago.",
  path: "/contact",
  image: "/images/photos/installer-sunny-roof.jpg",
});

export default function ContactPage() {
  return (
    <HubPage
      name="Contact"
      path="/contact"
      hero={{
        title: ["Let's talk", "about your project."],
        intro: "Pick the request that fits. Each one takes a few minutes, and we reply within one business day.",
        image: "/images/photos/installer-sunny-roof.jpg",
        imageAlt: "Installer working on a rooftop solar system",
        primaryCta: { label: "Get a free quote", href: "/request-a-quote" },
      }}
      heading="Choose an option below to get started"
      cards={[
        { title: "Solar Install Request", href: "/request-a-quote", image: "/images/photos/blue-house-solar.jpg", imageAlt: "Blue house with rooftop solar", body: "Start your solar project with a custom quote from our team.", action: "Get started" },
        { title: "Service Request", href: "/service-request", image: "/images/photos/repair-technicians.jpg", imageAlt: "Technicians checking a solar roof", body: "Need support with an existing system? We'll help you get it resolved.", action: "Get started" },
        { title: "EV Charging Request", href: "/ev-charging-request", image: "/images/photos/ev-charger-install.jpg", imageAlt: "Electrician installing a wall charger", body: "Tell us about your garage and panel for an accurate charger estimate.", action: "Get started" },
        { title: "Removal & Reinstallation Request", href: "/removal-reinstallation-request", image: "/images/photos/installer-close.jpg", imageAlt: "Installer handling a solar panel on a roof", body: "Getting a new roof? Have your panels removed and put back safely.", action: "Get started" },
        { title: "Book a Consultation", href: "/book", image: "/images/photos/calendar-planner.jpg", imageAlt: "Pen resting on a calendar", body: "Pick a time for a free phone call, video call or site visit.", action: "Pick a time" },
        { title: "Make a Payment", href: "/pay", image: "/images/photos/card-payment.jpg", imageAlt: "Paying by card at a computer", body: "Pay an invoice, deposit or service bill securely online.", action: "Pay now" },
        { title: "Call us", href: SITE.phoneHref, image: "/images/photos/phone-call.jpg", imageAlt: "Hands holding a smartphone", body: SITE.hours.map((h) => `${h.days} ${h.time}`).join(", "), action: SITE.phone },
        { title: "Email us", href: SITE.emailHref, image: "/images/photos/reading-guide.jpg", imageAlt: "Person reading outdoors", body: "Send your question any time and an engineer will reply.", action: SITE.email },
        { title: "Leave a Review", href: "/review", image: "/images/photos/brick-home-solar.jpg", imageAlt: "Home with a finished rooftop solar system", body: "Already a customer? Tell others how we did.", action: "Write a review" },
      ]}
      cta={{ title: "Prefer to write?", body: `Email us at ${SITE.email} and we'll get back to you within one business day.`, cta: { label: "Send an email", href: SITE.emailHref } }}
    />
  );
}
