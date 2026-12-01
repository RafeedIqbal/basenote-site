import CommercialPage from "@/components/site/CommercialPage";
import { pageMetadata } from "@/lib/cms/public";

export const generateMetadata = () => pageMetadata("perfume-brand-websites");

export default function Page() {
  return <CommercialPage page="perfume-brand-websites" />;
}
