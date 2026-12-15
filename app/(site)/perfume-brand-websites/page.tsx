import ProductPage from "@/components/site/ProductPages";
import { pageMetadata } from "@/lib/cms/public";

export const generateMetadata = () => pageMetadata("perfume-brand-websites");

export default function Page() {
  return <ProductPage page="perfume-brand-websites" />;
}
