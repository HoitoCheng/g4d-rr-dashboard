export type WeatherTemplate = 0 | 1 | 2 | 3 | 4;

export const WEATHER_TEMPLATES: { label: string; desc: string }[] = [
  { label: "Live Weather", desc: "Temp, humidity, pressure, wind, visibility" },
  { label: "Rainfall Radar", desc: "Hourly rain, accumulation, probability" },
  { label: "Satellite Cloud", desc: "Cloud layer + disaster points" },
  { label: "Extended Forecast", desc: "7~15 day weather forecast" },
  { label: "Special Weather", desc: "Heat/frost alerts, air quality, UV" },
];
