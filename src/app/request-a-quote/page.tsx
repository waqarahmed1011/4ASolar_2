import { RequestPage } from "@/components/page/RequestPage";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Request a Free Solar Quote",
  description: "Tell 4A Solar about your home or building and get a custom solar quote, sized from your real electric bills by a NABCEP-certified engineer in Chicago.",
  path: "/request-a-quote",
});

export default function Page() {
  return (
    <RequestPage
      form="quote"
      path="/request-a-quote"
      name="Solar install request"
      title={["Get a quote", "built on the math."]}
      intro="Answer a few quick questions and attach a recent electric bill if you have one. An engineer reviews every request."
      ready={[
        { title: "A recent electric bill", body: "A photo or PDF is fine. It shows us your real usage." },
        { title: "The project address", body: "We look at the roof by satellite before we call." },
        { title: "Roof age, if you know it", body: "An older roof may be worth replacing first." },
      ]}
    />
  );
}
