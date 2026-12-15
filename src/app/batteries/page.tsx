import { ServicePage } from "@/components/page/ServicePage";
import { SERVICES } from "@/content/services";
import { pageMetadata } from "@/lib/seo";

const data = SERVICES["batteries"];

export const metadata = pageMetadata({
  title: data.metaTitle,
  description: data.metaDescription,
  path: "/batteries",
  image: data.hero.image,
});

export default function BatteriesPage() {
  return <ServicePage data={data} />;
}
