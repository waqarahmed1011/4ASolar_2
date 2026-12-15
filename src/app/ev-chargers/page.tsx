import { ServicePage } from "@/components/page/ServicePage";
import { SERVICES } from "@/content/services";
import { pageMetadata } from "@/lib/seo";

const data = SERVICES["ev-chargers"];

export const metadata = pageMetadata({
  title: data.metaTitle,
  description: data.metaDescription,
  path: "/ev-chargers",
  image: data.hero.image,
});

export default function EvChargersPage() {
  return <ServicePage data={data} />;
}
