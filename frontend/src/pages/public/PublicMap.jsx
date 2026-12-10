import { PublicLayout } from "@/components/PublicLayout";
import { MapView } from "@/components/MapView";
import { useLanguage } from "@/context/LanguageContext";

export default function PublicMap() {
  const { t } = useLanguage();
  return (
    <PublicLayout>
      <div className="max-w-6xl mx-auto px-5 md:px-8 py-10">
        <h1 className="font-display text-3xl font-bold text-neutral-900 dark:text-white mb-1">
          {t("live_map", "Live Air & Noise Map")}
        </h1>
        <p className="text-neutral-500 mb-8">
          {t("telemetry_subtitle", "See how loud and how clean the air is across your city, right now.")}
        </p>
        <MapView linkBase="/explore" />
      </div>
    </PublicLayout>
  );
}
