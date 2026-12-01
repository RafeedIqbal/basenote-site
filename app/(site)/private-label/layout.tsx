import { PrivateContent } from "@/components/private-label/PrivateContent";
import { pageTemplates } from "@/data/cms-pages";
import { getOptionalPage } from "@/lib/cms/public";

export default async function Layout({ children }: { children: React.ReactNode }) {
  const privateLabel = await getOptionalPage("private-label");
  return <PrivateContent value={privateLabel ?? pageTemplates["private-label"]}>{children}</PrivateContent>;
}
