import { SiteFrame } from "@/components/site/shared";
import common from "@/components/private-label/PrivateLabel.module.css";
import styles from "@/components/private-label/PrivateLabelGuide.module.css";
import { PrivateGuideContent } from "@/components/private-label/PrivateContent";
import { getPage, pageMetadata } from "@/lib/cms/public";
import PrivateLabelGuidePage from "@/components/private-label/PrivateLabelGuidePage";
import { contactDetails } from "@/data/site-content";
import { projectChoiceValues } from "@/lib/private-label-project";

export const generateMetadata = () => pageMetadata("guide");

export default async function Page() {
  const form = { choices: projectChoiceValues, emailFallback: { prefix: contactDetails.emailFallbackPrefix, email: contactDetails.email } };
  return <SiteFrame className={common.page + " " + styles.page}><PrivateGuideContent value={await getPage("guide")} form={form}><PrivateLabelGuidePage /></PrivateGuideContent></SiteFrame>;
}
