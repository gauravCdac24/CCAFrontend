import { Box } from '@mui/material';
import React from 'react';
import Chart from 'react-apexcharts';
import { useSelector } from 'react-redux';
import { sanitizeChartSeries } from './chartSeries';

const CustomPieChart = ({ 
  series, 
  categories, 
  colors, 
  id,
  legend = false,
  height = 400,
  type = 'donut',
  toolbar = false,
}) => {

  const isDarkMode = useSelector((state) => state.colorMode.isDarkMode);
  const nonce = useSelector((state) => state.customNonce.nonce);

  const safeSeries = sanitizeChartSeries(series);

  const mainChartPie ={
    series: safeSeries,
    options: {
      ...(colors && { colors }),
      chart: {
        id: `mainchart${id}`,
        type: type,
        toolbar: {
          show: toolbar,
          autoSelected: 'pan'
        },
        nonce: nonce
      },
     
      dataLabels: {
        enabled: true,
        
      },
      fill: {
        type: 'gradient',
        colors: colors
      },
      plotOptions: {
        pie: {
          startAngle: -90,
          endAngle: 270
        }
      },
      
     legend: {
      position: 'bottom',
      labels: {
        colors: isDarkMode?'#FFFFFF':'#000000'  ,
      },
      show: legend
    },
      
      labels: categories,
    },
}

  return (
    <>
      <Box>
        <Chart
          options={mainChartPie.options}
          series={safeSeries}
          type={type}
          height={height}
        />
      </Box>
    </>
  );
};

export default CustomPieChart;
