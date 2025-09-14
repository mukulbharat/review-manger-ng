import { ChartData, ChartType, ChartOptions } from 'chart.js';

export interface CustomChartConfig<TType extends ChartType = ChartType> {
  data: ChartData<TType, number[], string>;
  type: TType;
  options: ChartOptions<TType>;
  plugins: any[];
}