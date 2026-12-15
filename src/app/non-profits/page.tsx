import { ServicePage } from "@/components/page/ServicePage";
import { SERVICES } from "@/content/services";
import { pageMetadata } from "@/lib/seo";

const data = SERVICES["non-profits"];

export const metadata = pageMetadata({
  title: data.metaTitle,
  description: data.metaDescription,
  path: "/non-profits",
  image: data.hero.image,
});

export default function NonProfitsPage() {
  return <ServicePage data={data} />;
}
