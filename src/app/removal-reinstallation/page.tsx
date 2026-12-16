import { ServicePage } from "@/components/page/ServicePage";
import { SERVICES } from "@/content/services";
import { pageMetadata } from "@/lib/seo";

const data = SERVICES["removal-reinstallation"];

export const metadata = pageMetadata({
  title: data.metaTitle,
  description: data.metaDescription,
  path: "/removal-reinstallation",
  image: data.hero.image,
});

export default function RemovalReinstallationPage() {
  return <ServicePage data={data} />;
}
