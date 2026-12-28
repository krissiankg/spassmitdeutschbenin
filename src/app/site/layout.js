import SiteHeader from "@/components/site/SiteHeader";
import SiteFooter from "@/components/site/SiteFooter";
import { CONTACT, IMG, ONLINE, isOnlineLaunchUpcoming } from "@/lib/site-content";
import { getInscriptionLinks, getPlatformBase, getSitePrefix } from "@/lib/site-prefix";
import { getOsdStatus } from "@/lib/course-offers";

export const metadata = {
  title: {
    default: "Spass Mit Deutsch Bénin | Centre de formation en langue allemande",
    template: "%s | Spass Mit Deutsch Bénin",
  },
  description:
    "Apprenez l'allemand au Bénin, du niveau A1 au C1. Préparation aux examens ÖSD, TELC, Goethe et ECL à Cotonou, Calavi, Parakou, Bohicon, Porto-Novo et Natitingou.",
};

// L'en-tête annonce les sessions ÖSD ouvertes : sans ce délai, les pages fixes garderaient une session fermée.
export const revalidate = 300;

export default async function SiteLayout({ children }) {
  const prefix = getSitePrefix();
  const platformUrl = getPlatformBase();
  const links = getInscriptionLinks();
  const osd = await getOsdStatus();
  const online = isOnlineLaunchUpcoming() ? { start: ONLINE.start } : null;
  return (
    <div className="min-h-screen flex flex-col bg-white text-gray-800 [color-scheme:light]">
      <SiteHeader prefix={prefix} platformUrl={platformUrl} links={links} osd={osd} online={online} logo={IMG.logo} contact={CONTACT} />
      <main className="flex-1">{children}</main>
      <SiteFooter prefix={prefix} platformUrl={platformUrl} logo={IMG.logo} badge={IMG.footerBadge} contact={CONTACT} />
    </div>
  );
}
