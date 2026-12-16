import Link from "next/link";
import { MessagePage } from "@/components/page/MessagePage";

export const metadata = { title: "Page Not Found" };

export default function NotFound() {
  return (
    <MessagePage eyebrow="Page not found" title={["This page isn't here.", "Let's get you back."]} body="The link may be old, or the address may have a typo. Try one of these instead.">
      <Link href="/" className="virya-btn-primary">Go to the homepage</Link>
      <Link href="/services" className="virya-btn-ghost">See our services</Link>
      <Link href="/contact" className="virya-btn-ghost">Contact us</Link>
    </MessagePage>
  );
}
