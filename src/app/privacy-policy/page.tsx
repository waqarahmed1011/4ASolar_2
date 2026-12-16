import Link from "next/link";
import { LegalPage } from "@/components/page/LegalPage";
import { pageMetadata } from "@/lib/seo";
import { SITE } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Privacy Policy",
  description: "How 4A Solar collects, uses and protects the information you share through our website, forms and roof check.",
  path: "/privacy-policy",
});

export default function PrivacyPolicyPage() {
  return (
    <LegalPage title="Privacy Policy" updated="December 16, 2026">
      <p>
        This policy explains what information 4A Solar (&ldquo;we&rdquo;, &ldquo;us&rdquo;) collects when you use {SITE.url.replace("https://", "")},
        how we use it, and the choices you have. We keep it simple: we collect what we need to answer your request and
        design your system, and we never sell your personal information.
      </p>

      <h2>Information you give us</h2>
      <ul>
        <li><strong>Quote, service, EV charging and removal requests:</strong> your name, email, phone number, address, details about your project or system, your message, and any files you upload (for example utility bills, photos or roof plans).</li>
        <li><strong>Referrals:</strong> your contact details, and the name, contact details and address of the person you refer. We use theirs only to contact them about solar, and to send your reward.</li>
        <li><strong>Consultation bookings:</strong> your contact details, preferred date and time, and for site visits the site address.</li>
        <li><strong>Roof check:</strong> the address you enter, and your bill, utility and goal. We use the address to look up sunlight and roof data. We count each estimate with its town, ZIP code and system size, but not your street address or name. The rest is only sent to us if you ask us to review your estimate, and then we match the two. If you choose to save an estimate, it stays on your device.</li>
        <li><strong>Job applications:</strong> your contact details, experience, and the résumé or certificates you upload.</li>
      </ul>

      <h2 id="chat" style={{ scrollMarginTop: 130 }}>Chat assistant</h2>
      <p>
        Our chat is answered by AI, not a person. When it&apos;s switched on, the questions you type and recent messages in the
        same chat go to OpenRouter and the company running the AI model, such as NVIDIA. They may keep messages and use them to
        improve their services. We remove email addresses, phone numbers and card numbers we recognize before sending, but please
        don&apos;t type personal, health or payment details. We don&apos;t save chats on our side. The chat stays in your browser
        until you close the tab or start over.
      </p>

      <h2>Online payments</h2>
      <p>
        Payments are handled by Stripe. We send Stripe your name, email, amount and invoice or project number. You enter your card
        or bank details on Stripe&apos;s page, and we never see the full number. Stripe handles those details under its own{" "}
        <a href="https://stripe.com/privacy">privacy policy</a>. We keep a record of the payment for our accounts.
      </p>

      <h2>Information collected automatically</h2>
      <p>
        When you browse the site, we record how you found us (for example the referring website or a campaign tag in the link),
        the first page you landed on and the pages you viewed. This is attached to any form you send so we know which pages are
        helpful. If Google Analytics is enabled, it also collects standard usage data such as device type, approximate location
        and pages visited. See our <Link href="/cookie-policy">Cookie Policy</Link> for details.
      </p>

      <h2>How we use your information</h2>
      <ul>
        <li>To respond to your inquiry, prepare a quote and design your system</li>
        <li>To schedule and carry out consultations, site visits, installations and service</li>
        <li>To review job applications</li>
        <li>To explain and apply for incentives on your behalf when you ask us to (for example Illinois Shines or utility programs)</li>
        <li>To understand which pages and services are useful, and improve the website</li>
        <li>To meet legal, tax, permitting and utility interconnection requirements</li>
      </ul>

      <h2>Who we share it with</h2>
      <p>We share information only as needed to do the work you asked for, with:</p>
      <ul>
        <li><strong>Service providers</strong> that run our website and forms (Netlify), store your requests (Supabase), send our emails (Resend), payments (Stripe), the chat assistant (OpenRouter and its AI model providers) and analytics (Google Analytics, if enabled)</li>
        <li><strong>Address and solar data services</strong> used by the roof check: the U.S. Census Bureau geocoder, OpenStreetMap Nominatim, the U.S. Geological Survey (aerial photos), the National Renewable Energy Laboratory (NREL), and Google Maps Platform when enabled. They receive the address or map coordinates only.</li>
        <li><strong>Utilities, permitting offices, incentive programs and financing partners</strong>, when your project requires it and you&apos;ve asked us to proceed</li>
        <li><strong>Authorities</strong>, when the law requires it</li>
      </ul>
      <p>We do not sell or rent your personal information.</p>

      <h2>How long we keep it</h2>
      <p>
        Requests you send are kept in our company records, with your answers, files, how you found us and our notes about your project. We keep inquiry and project records for as long as needed to serve you, support your system&apos;s warranties and meet
        legal requirements. Job applications are kept for up to two years unless you ask us to delete them sooner.
      </p>

      <h2>Your choices</h2>
      <ul>
        <li>Ask to see, correct or delete the personal information we hold about you</li>
        <li>Ask us to stop contacting you at any time</li>
        <li>Block or delete cookies and site storage in your browser settings</li>
      </ul>
      <p>
        To make a request, email <a href={SITE.emailHref}>{SITE.email}</a> or call <a href={SITE.phoneHref}>{SITE.phone}</a>.
      </p>

      <h2>Security</h2>
      <p>
        The site is served over HTTPS and form submissions are stored with our hosting provider. No method of transmission is
        perfectly secure, so please don&apos;t send sensitive financial information (such as bank or card numbers) through our forms.
      </p>

      <h2>Children</h2>
      <p>This website is not directed to children under 13, and we do not knowingly collect their information.</p>

      <h2>Changes</h2>
      <p>If we change this policy, we&apos;ll post the new version here and update the date at the top.</p>
    </LegalPage>
  );
}
