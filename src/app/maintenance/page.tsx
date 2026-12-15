import { ServicePage } from "@/components/page/ServicePage";
import { SERVICES } from "@/content/services";
import { pageMetadata } from "@/lib/seo";

const data = SERVICES["maintenance"];

export const metadata = pageMetadata({
  title: data.metaTitle,
  description: data.metaDescription,
  path: "/maintenance",
  image: data.hero.image,
});

export default function MaintenancePage() {
  return <ServicePage data={data} />;
}
