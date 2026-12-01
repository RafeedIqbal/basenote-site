import CommercialPage from "@/components/site/CommercialPage";
import { pageMetadata } from "@/lib/cms/public";

export const generateMetadata = () => pageMetadata("wholesale-fragrance-oils");

export default function Page() {
  return <CommercialPage page="wholesale-fragrance-oils" />;
}
