import { ServicePage } from "@/components/page/ServicePage";
import { SERVICES } from "@/content/services";
import { pageMetadata } from "@/lib/seo";

const data = SERVICES["commercial"];

export const metadata = pageMetadata({
  title: data.metaTitle,
  description: data.metaDescription,
  path: "/commercial",
  image: data.hero.image,
});

export default function CommercialPage() {
  return <ServicePage data={data} />;
}
