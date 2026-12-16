import Link from "next/link";
import { LegalPage } from "@/components/page/LegalPage";
import { pageMetadata } from "@/lib/seo";
import { SITE } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Cookie Policy",
  description: "The cookies and browser storage 4A Solar's website uses, what each is for, and how to control them.",
  path: "/cookie-policy",
});

const ROWS = [
  { name: "4a_first_touch", type: "Local storage", purpose: "Remembers how you first found us (landing page, referring site, campaign tags) so it can be included with a form you send.", length: "Until you clear it" },
  { name: "4a_pages", type: "Session storage", purpose: "The pages viewed during this visit, included with a form you send.", length: "Until you close the tab" },
  { name: "4a-form-*", type: "Local storage", purpose: "Saves your answers in a request form you haven't finished, so you can come back to it. Files you attach are not saved. Deleted when you send the form.", length: "7 days" },
  { name: "4a-estimate", type: "Local storage", purpose: "Keeps a solar estimate you choose to save, including the address, on your device so you can reopen it.", length: "30 days, or until you delete it" },
  { name: "4a-chat", type: "Session storage", purpose: "Keeps your chat with our assistant as you move between pages.", length: "Until you close the tab or start over" },
  { name: "4a-chat-hint", type: "Session storage", purpose: "Remembers that the chat hint was already shown, so it appears once.", length: "Until you close the tab" },
  { name: "4a-hero-variant", type: "Local storage", purpose: "Remembers which homepage banner version you chose to preview.", length: "Until you clear it" },
  { name: "4a-roof-prefill", type: "Session storage", purpose: "Carries an address typed on the homepage to the roof check page. Deleted as soon as it's read.", length: "Moments" },
  { name: "_ga, _ga_*", type: "Cookie (Google Analytics)", purpose: "Counts visits and shows which pages lead to quote requests. Only set if analytics is enabled.", length: "Up to 2 years" },
];

export default function CookiePolicyPage() {
  return (
    <LegalPage title="Cookie Policy" updated="December 15, 2026">
      <p>
        Cookies and browser storage are small pieces of data a website saves on your device. We use very few, and none are
        used for advertising or sold to anyone. This page lists them.
      </p>

      <h2>What we use</h2>
      <div style={{ overflowX: "auto" }} tabIndex={0} role="region" aria-label="Cookie list"><table>
        <thead>
          <tr><th>Name</th><th>Type</th><th>Purpose</th><th>How long</th></tr>
        </thead>
        <tbody>
          {ROWS.map((r) => (
            <tr key={r.name}><td><code>{r.name}</code></td><td>{r.type}</td><td>{r.purpose}</td><td>{r.length}</td></tr>
          ))}
        </tbody>
      </table></div>

      <h2>Third-party services</h2>
      <p>
        Our website and forms are hosted by Netlify, which may set cookies needed for security and spam protection. If Google
        Analytics is enabled, Google sets the cookies listed above; you can opt out with Google&apos;s{" "}
        <a href="https://tools.google.com/dlpage/gaoptout" target="_blank" rel="noopener noreferrer">browser add-on</a>.
        Links to Google, Yelp, Facebook and Illinois Shines take you to sites with their own cookie policies.
      </p>

      <h2>Your choices</h2>
      <p>
        You can block or delete cookies and site storage at any time in your browser settings. The site still works without
        them; we just won&apos;t know how you found us.
      </p>

      <h2>Questions</h2>
      <p>
        Email <a href={SITE.emailHref}>{SITE.email}</a> or call <a href={SITE.phoneHref}>{SITE.phone}</a>. See also our{" "}
        <Link href="/privacy-policy">Privacy Policy</Link>.
      </p>
    </LegalPage>
  );
}
