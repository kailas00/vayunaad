import { PublicLayout } from "@/components/PublicLayout";
import { ExploreView } from "@/components/ExploreView";
import { useLanguage } from "@/context/LanguageContext";

export default function Explore() {
  const { t } = useLanguage();
  return (
    <PublicLayout>
      <div className="max-w-5xl mx-auto px-5 md:px-8 py-10">
        <h1 className="font-display text-3xl font-bold text-neutral-900 dark:text-white mb-1 text-center">
          {t("check_area", "Check Any Area")}
        </h1>
        <p className="text-neutral-500 mb-8 text-center">
          {t("search", "Type a neighbourhood name to see its noise and air quality.")}
        </p>
        <ExploreView />
      </div>
    </PublicLayout>
  );
}
