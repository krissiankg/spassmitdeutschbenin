import ResultsPortal from "@/components/site/ResultsPortal";
import { getPlatformBase } from "@/lib/site-prefix";

export const metadata = { title: "Résultats d'examen" };

export default function ResultatsPage() {
  return <ResultsPortal platformUrl={getPlatformBase()} />;
}
