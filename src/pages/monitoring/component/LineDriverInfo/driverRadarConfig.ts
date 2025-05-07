import * as echarts from 'echarts'
import { api } from '@/api'

/**
 * 获取用户五维能力图表数据
 * @param userName 用户名
 * @param lineCode 线路代码
 * @returns Promise<数据>
 */
export const fetchDriverRadarData = async (userName: string) => {
  try {
    const response = await api.getFiveDimensionsChart({
      data: {
        userName,
      },
    })

    if (response.code === 200) {
      let values = response.data?.map((item: { value: any }) => item.value)
      return values || []
    } else {
      console.error('获取五维能力图表数据失败:', response.message)
      return null
    }
  } catch (error) {
    console.error('获取五维能力图表数据异常:', error)
    return null
  }
}

/**
 * 获取司机雷达图的配置
 * @param radarData 五维能力图表数据
 * @returns echarts雷达图配置项
 */
const dimensionNames = ['基础综合能力', '业务学习能力', '应急处置能力', '执标作业能力', '隐患识别能力']
export const getDriverRadarOption = (radarData: any): echarts.EChartsOption => {
  // 使用API返回的数据构建雷达图
  let values = radarData || [0, 0, 0, 0, 0] // 使用默认值作为后备
  console.log(radarData, 'radarData')

  // 雷达图配置
  return {
    color: ['#5470C6'],
    title: {
      text: '',
      textStyle: {
        color: '#fff',
        fontSize: 14,
      },
      left: 'center',
      right: 20,
    },
    grid: {},
    tooltip: {
      trigger: 'item',
      backgroundColor: 'rgba(0,0,0,0.7)',
      borderColor: '#5470C6',
      borderWidth: 1,
      textStyle: {
        color: '#fff',
      },
      // 自定义提示框内容
      formatter: function (params: any) {
        const value = params.value
        let result = `<div style="font-weight:bold;margin-bottom:5px;">${params.name}</div>`

        // 循环添加各维度的值
        for (let i = 0; i < dimensionNames.length; i++) {
          const val = Array.isArray(value) && value.length > i ? value[i] : 0
          const colorSpan = `<span style="display:inline-block;width:10px;height:10px;background-color:${params.color};margin-right:5px;border-radius:50%;"></span>`
          result += `${colorSpan}${dimensionNames[i]}: <span style="font-weight:bold;float:right;margin-left:15px;">${val}</span><br/>`
        }

        return result
      },
    },

    radar: {
      // 雷达图的指示器，用来指定雷达图中的多个变量
      indicator: [
        { name: '基础综合能力', max: 100 },
        { name: '业务学习能力', max: 100 },
        { name: '应急处置能力', max: 100 },
        { name: '执标作业能力', max: 100 },
        { name: '隐患识别能力', max: 100 },
      ],
      radius: '45%',
      // 设置雷达图样式
      shape: 'circle',
      splitNumber: 4,
      axisName: {
        color: '#fff',
      },

      splitLine: {
        lineStyle: {
          color: '#5470C6',
        },
      },
      splitArea: {
        show: false,
      },
      axisLine: {
        lineStyle: {
          color: '#5470C6',
        },
      },
    },
    series: [
      {
        name: '司机能力评估',
        type: 'radar',
        data: [
          {
            value: values,
            name: '五维能力',
            areaStyle: {
              color: '#5470C6',
            },
          },
        ],
      },
    ],
  }
}

/**
 * 初始化echarts实例
 * @param chartDom DOM元素
 * @param option 图表配置
 * @returns echarts实例
 */
export const initEChart = (chartDom: HTMLElement, option: echarts.EChartsOption): echarts.ECharts => {
  const chart = echarts.init(chartDom)
  chart.setOption(option)
  return chart
}
