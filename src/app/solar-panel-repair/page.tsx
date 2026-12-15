import { ServicePage } from "@/components/page/ServicePage";
import { SERVICES } from "@/content/services";
import { pageMetadata } from "@/lib/seo";

const data = SERVICES["solar-panel-repair"];

export const metadata = pageMetadata({
  title: data.metaTitle,
  description: data.metaDescription,
  path: "/solar-panel-repair",
  image: data.hero.image,
});

export default function SolarPanelRepairPage() {
  return <ServicePage data={data} />;
}
