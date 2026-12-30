import { CloudLightning, Flame, Footprints, MapPin, Sun, Waves, Wheat, type LucideIcon } from "lucide-react";

const icons = new Map<string, LucideIcon>([
  ["Flood", Waves], ["Wildfire", Flame], ["Drought", Sun],
  ["Storm", CloudLightning], ["Displacement", Footprints], ["FoodInsecurity", Wheat],
]);

export default function DisasterIcon({ type, size = 18 }: { type: string; size?: number }) {
  const Icon = icons.get(type) ?? MapPin;
  return <Icon aria-hidden size={size} strokeWidth={1.8} style={{ flexShrink: 0 }} />;
}
