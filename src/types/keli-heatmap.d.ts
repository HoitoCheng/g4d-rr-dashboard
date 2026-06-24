declare module "keli-heatmap.js" {
  interface HeatmapConfig {
    container?: HTMLElement;
    radius?: number;
    maxOpacity?: number;
    minOpacity?: number;
    blur?: number;
    gradient?: Record<string, string>;
    width?: number;
    height?: number;
  }

  interface HeatmapDataPoint {
    x: number;
    y: number;
    value: number;
  }

  interface HeatmapData {
    max: number;
    min?: number;
    data: HeatmapDataPoint[];
  }

  interface HeatmapInstance {
    setData(data: HeatmapData): void;
    addData(data: HeatmapDataPoint | HeatmapDataPoint[]): void;
    getDataURL(): string;
    repaint(): void;
    _renderer: { canvas: HTMLCanvasElement };
  }

  interface HeatmapFactory {
    create(config: HeatmapConfig): HeatmapInstance;
  }

  const heatmap: HeatmapFactory;
  export default heatmap;
}
