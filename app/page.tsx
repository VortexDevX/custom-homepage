import TabStartApp from "@/components/TabStartApp";
import { SettingsProvider } from "@/lib/settings-store";

export default function Home() {
  return (
    <SettingsProvider>
      <TabStartApp />
    </SettingsProvider>
  );
}
