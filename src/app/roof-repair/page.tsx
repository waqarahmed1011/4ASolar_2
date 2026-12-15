import { ServicePage } from "@/components/page/ServicePage";
import { SERVICES } from "@/content/services";
import { pageMetadata } from "@/lib/seo";

const data = SERVICES["roof-repair"];

export const metadata = pageMetadata({
  title: data.metaTitle,
  description: data.metaDescription,
  path: "/roof-repair",
  image: data.hero.image,
});

export default function RoofRepairPage() {
  return <ServicePage data={data} />;
}
