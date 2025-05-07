import React, { FC, useEffect, useRef, useState } from 'react'
import * as echarts from 'echarts'
import { getDriverRadarOption, initEChart, fetchDriverRadarData } from './driverRadarConfig'
import './DriverRadarChart.scss'

interface IDriverRadarChartProps {
  driverInfo: any
  loading: boolean
  show: boolean
}

const DriverRadarChart: FC<IDriverRadarChartProps> = ({ driverInfo, loading, show }) => {
  // 创建 ref 用于保存 echarts 实例
  const chartRef = useRef<echarts.ECharts | null>(null)
  const [radarData, setRadarData] = useState<any>(null)
  const [loadingData, setLoadingData] = useState<boolean>(false)

  // 获取五维能力图表数据
  useEffect(() => {
    const getRadarData = async () => {
      console.log(driverInfo?.userCode, '!show || loading || !driverInfo?.userCode || !driverInfo?.userName')

      if (!show || loading || !driverInfo?.userCode) {
        return
      }

      try {
        setLoadingData(true)
        // 获取线路代码，可能需要根据实际情况调整
        const userName = driverInfo?.userCode || ''
        const data = await fetchDriverRadarData(userName)
        console.log(data, 'datadata')

        setRadarData(data)
      } catch (error) {
        console.error('获取雷达图数据失败:', error)
      } finally {
        setLoadingData(false)
      }
    }

    getRadarData()
  }, [show, loading, driverInfo])

  // 渲染雷达图
  useEffect(() => {
    if (!show || loading || loadingData) return

    // 确保 DOM 已经渲染完成
    const chartDom = document.getElementById('driverRadarChart')
    if (!chartDom) return

    // 如果已有实例，先销毁
    if (chartRef.current) {
      chartRef.current.dispose()
    }

    // 获取配置并初始化图表
    const option = getDriverRadarOption(radarData)
    chartRef.current = initEChart(chartDom, option)

    // 添加窗口大小变化时的自适应调整
    const handleResize = () => {
      chartRef.current?.resize()
    }
    window.addEventListener('resize', handleResize)

    return () => {
      window.removeEventListener('resize', handleResize)
      if (chartRef.current) {
        chartRef.current.dispose()
        chartRef.current = null
      }
    }
  }, [show, loading, loadingData, radarData])

  return (
    <div className="driver-radar-chart-container">
      {loadingData ? (
        <div className="radar-loading">加载中...</div>
      ) : (
        <div id="driverRadarChart" className="driver-radar-chart"></div>
      )}
    </div>
  )
}

export default DriverRadarChart
