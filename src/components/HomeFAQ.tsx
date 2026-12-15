import { FAQ } from "@/components/page/FAQ";
import { JsonLd, faqJsonLd } from "@/lib/seo";
import { HOME_FAQS } from "@/content/homeFaqs";

export function HomeFAQ() {
  return (
    <>
      <JsonLd data={faqJsonLd(HOME_FAQS)} />
      <FAQ items={HOME_FAQS} background="#eee8e2" id="home-faq" />
    </>
  );
}
