import WeatherGrid from "../panel/weatherGrid";
import { ContentFade } from "../components/contentLayout";

export default function WeatherLayout() {
  return (
    <ContentFade key="weather" style={{ gridArea: "1 / 1 / 7 / 5", position: "relative" }}>
      <WeatherGrid />
    </ContentFade>
  );
}
