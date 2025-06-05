import LineHead from '@/pages/monitoring/component/LineHead'
import InfoWarningPublish from '@/pages/monitoring/component/InfoWarningPublish'
import InfoPublicNotice from '@/pages/monitoring/component/InfoPublicNotice'
import InfoPublishTransfer from '@/pages/monitoring/component/InfoPublishTransfer'
import LineCoreChart from '@/pages/monitoring/component/LineCoreChart'
import InfoDriverInfo from '@/pages/monitoring/component/InfoDriverInfo'
import InfoEmergencyEvent from '@/pages/monitoring/component/InfoEmergencyEvent'
import InfoEmergencySuggestion from '@/pages/monitoring/component/InfoEmergencySuggestion'
import InfoTrainList from '@/pages/monitoring/component/InfoTrainList'
import LineATS from '@/pages/monitoring/component/LineATS'
import { useEffect, useState, useRef } from 'react'
import { Button, FloatButton, Input, List, Modal, Space, Tooltip, Flex, GetProp, Spin, GetRef, message } from 'antd'
import {
  ExclamationCircleFilled,
  FrownOutlined,
  QuestionCircleOutlined,
  RedditOutlined,
  SendOutlined,
  SmileOutlined,
  SyncOutlined,
  UserOutlined,
} from '@ant-design/icons'
import { useNavigate, history, useLocation } from 'umi'
import { useLanguage, usePicture } from '@/utils/i18'
import { cloneDeep, debounce } from 'lodash'
import { Storage } from '@/utils/storage'
import { storageEnum } from '@/service/enum/storageEnum'
import IconFont from '@/components/icon-font'
import dayjs from 'dayjs'
import { observer } from 'mobx-react-lite'
import appStore from '@/store/appStore'
import lineStore from '@/store/lineStore'
import LineSelect from '@/pages/monitoring/component/LineSelect'
import LineSetting from '@/pages/monitoring/component/LineSetting'
import LineDriverInfo from '@/pages/monitoring/component/LineDriverInfo'
import type { ITrainColorList } from '@/pages/monitoring/component/LineSetting/config'
import { getDefaultLineInfo, storeSelectedLine } from '@/pages/monitoring/component/LineSelect/lineConfig'
import type { ILineInfo } from '@/pages/monitoring/component/LineSelect/lineConfig'
import type { IProps as LineSelectProps } from '@/pages/monitoring/component/LineSelect'
import { lineActionEnum } from '@/service/enum/lineActionEnum'
import { SettingOutlined } from '@ant-design/icons'
import {
  loadAtsStatus,
  loadyardDriverStatus,
  loadWaitingDriverStatus,
  loadVehicleStatus,
  loadStationStatus,
  loadStationRouteRelation,
  loadLineBasicData,
  loadEarlyWarning,
  loadElecOrderData,
  loadTaskEarlyWarning,
  loadPublicNotice,
  loadLineSetting,
} from './hook'
import './index.scss'
import styles from './index.scss'
import classNames from 'classnames'
import userImage from '@/assets/img/common/image.png'
import ai from '@/assets/img/common/ai.png'
import AIChatModal from './component/AIChatModal'
import { api } from '@/api'
const { confirm } = Modal

interface Props {
  [key: string]: any
}

const Monitoring: React.FC<Props> = (props) => {
  const navigate = useNavigate()
  const [input, setInput] = useState('')
  const [isAuthLoading, setIsAuthLoading] = useState(false)
  // const [companyName, setcompanyName] = useState<string>('上海XX线运营协同中心');
  const [currentTime, setCurrentTime] = useState<string>(dayjs().format('YYYY-MM-DD HH:mm'))
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false)
  const [isInfoTrainListExpand, setIsInfoTrainListExpand] = useState<boolean>(false)
  const [isOpenDialog, setIsOpenDialog] = useState<boolean>(false)
  /** 当前路线信息 */
  const [lineInfo, setLineInfo] = useState<ILineInfo>(getDefaultLineInfo())
  /** 定时器 */
  const intervalRef = useRef<{
    timeInterval: NodeJS.Timer | null
    loadAtsStatus: NodeJS.Timer | null
    loadyardDriverStatus: NodeJS.Timer | null
    loadWaitingDriverStatus: NodeJS.Timer | null
    loadVehicleStatus: NodeJS.Timer | null
    loadStationStatus: NodeJS.Timer | null
    loadEarlyWarning: NodeJS.Timer | null
  }>({
    timeInterval: null,
    loadAtsStatus: null,
    loadyardDriverStatus: null,
    loadWaitingDriverStatus: null,
    loadVehicleStatus: null,
    loadStationStatus: null,
    loadEarlyWarning: null,
  })

  /** 【弹窗信息】线路选择 */
  const [lineSelectProps, setLineSelectProps] = useState<{
    show: boolean
    selectedLineInfo: ILineInfo | null
    title: string
    [key: string]: any
  }>({
    show: false,
    selectedLineInfo: null,
    title: '线路选择',
  })
  /** 【弹窗信息】设置 */
  const [lineSettingProps, setLineSettingProps] = useState<{
    show: boolean
  }>({
    show: false,
  })
  /** 刷新key */
  const [resizeRefresh, setResizeRefresh] = useState<number>(0)
  const resizeRefreshRef = useRef<number>(0)
  /** 模块搜索 */
  const [shrink, setShrink] = useState<{
    left: boolean
    right: boolean
    bottom: boolean
  }>({
    left: false,
    right: false,
    bottom: false,
  })

  /**
   * @function
   * @desc 更新时间
   */
  const updateCurrentTime = async () => {
    const time = dayjs().format('YYYY-MM-DD HH:mm')
    setCurrentTime(time)
  }

  /**
   * @function
   * @desc 展示路线设置
   */
  const handleShowLineSetting = () => {
    setLineSettingProps({ show: true })
  }

  /**
   * @function
   * @desc 关闭路线设置
   */
  const handleCloseLineSetting = () => {
    setLineSettingProps({ show: false })
  }

  /**
   * @function
   * @desc 完成路线设置
   */
  const handleCompleteLineSetting = (trainColorList: ITrainColorList) => {
    handleCloseLineSetting()
    lineStore.launchLineAction({
      action: lineActionEnum.TRAINCOLORCHANGE,
      payload: cloneDeep(trainColorList),
    })
  }

  /**
   * @function
   * @desc 点击展示线路选择
   */
  const handleShowSelectLine = () => {
    setLineSelectProps({
      ...lineSelectProps,
      show: true,
      selectedLineInfo: { ...lineInfo },
    })
  }

  /**
   * @function
   * @desc 关闭线路选择
   */
  const handleCloseLineSelect = () => {
    setLineSelectProps({
      ...lineSelectProps,
      show: false,
    })
  }

  /**
   * @function
   * @desc 完成路线选择
   * @param nextLineInfo
   */
  const handleCompleteLineSelect: LineSelectProps['onComplete'] = (nextLineInfo) => {
    handleCloseLineSelect()
    const { imgSrc, value, linkUrl } = nextLineInfo
    /** 重复选择路线，不会重新加载数据 */
    if (lineInfo.lineCode !== value) {
      /** 缓存选择的路线 */
      console.log(value, '------------------》value;/weather/7d')
      storeSelectedLine(value)

      /** 重新渲染路线图 */
      lineStore.launchLineAction({
        payload: { lineCode: value },
        action: lineActionEnum.LINECODECHANGE,
      })

      /** 更新选中的路线信息 */
      setLineInfo({
        imgSrc,
        lineCode: value,
        updateTime: Date.now(),
      })

      /** 初始化，不展示路线图 */
      lineStore.setShowLineChart(false)

      /**
       * @desc 因为定时器延后执行，所有有些方法必须在最开始执行一遍
       */
      loadFirstRenderData()

      /** 加载定时数据 */
      loadIntervalData()
    }
  }

  /**
   * @function
   * @desc 页面size发生变化
   */
  const runDeounceResize = debounce(() => {
    resizeRefreshRef.current = resizeRefreshRef.current + 1
    setResizeRefresh(resizeRefreshRef.current)
    /** 【更新全局】记录页面resize的改变时间 */
    appStore.updateResizeChange()
  }, 150)

  const listenResize = () => {
    runDeounceResize()
  }

  /**
   * @function
   * @desc 展示信息
   */
  const handleShowInfo = () => {}

  /**
   * @function
   * @desc 全屏、退出全屏
   */
  const handleToggleScreen = () => {
    const nextValue = !isFullscreen
    setIsFullscreen(!isFullscreen)

    if (nextValue) {
      /** 全屏 */
      // document.documentElement.requestFullscreen();
      setShrink({
        left: true,
        right: true,
        bottom: true,
      })
    } else {
      /** 退出全屏 */
      // document.exitFullscreen();
      setShrink({
        left: false,
        right: false,
        bottom: false,
      })
    }

    setTimeout(() => {
      lineStore.launchLineAction({
        action: lineActionEnum.ADAPTLINECHART,
        payload: Date.now(),
      })
    }, 450)
  }

  /**
   * @function
   * @desc 定时器中初次加载的数据
   */
  const loadFirstRenderData = async () => {
    if (appStore.isDenied()) {
      console.log('授权已被拒绝，跳过数据加载')
      return
    }
    /** 加载站台、路线关系数据 */
    loadStationRouteRelation()
    /** 加载 ats状态数据 */
    loadAtsStatus()
    /** 加载 车站执勤数据 */
    loadyardDriverStatus()
    /** 加载 待出发司机 */
    loadWaitingDriverStatus()
    /** 加载 司机的数据 */
    loadVehicleStatus()
    /** 加载 车站的数据 */
    loadStationStatus()
    /** 加载路线数据 */
    loadLineBasicData()
    /** 加载发布调令 */
    loadElecOrderData()
    /** 加载列车警告 */
    loadTaskEarlyWarning()
    /** 加载通知公告 */
    loadPublicNotice()
    /** 加载路线图设置的数据 */
    loadLineSetting()
  }

  /**
   * @function
   * @desc 加载定时数据
   */
  const loadIntervalData = () => {
    if (appStore.isDenied()) {
      console.log('授权已被拒绝，跳过定时器设置')
      return
    }
    /** 一次性全部清除定时器 */
    clearInterval(intervalRef.current!.loadAtsStatus!)
    clearInterval(intervalRef.current!.loadyardDriverStatus!)
    clearInterval(intervalRef.current!.loadWaitingDriverStatus!)
    clearInterval(intervalRef.current!.loadVehicleStatus!)
    clearInterval(intervalRef.current!.loadStationStatus!)
    clearInterval(intervalRef.current!.loadEarlyWarning!)

    const time = 1000 * 3
    const earlyWarnTime = 1000 * 10
    intervalRef.current.loadAtsStatus = setInterval(() => {
      loadAtsStatus()
    }, 1000 * 30)
    intervalRef.current.loadyardDriverStatus = setInterval(() => {
      loadyardDriverStatus()
    }, 1000 * 30)
    intervalRef.current.loadWaitingDriverStatus = setInterval(() => {
      loadWaitingDriverStatus()
    }, 1000 * 30)
    intervalRef.current.loadVehicleStatus = setInterval(() => {
      loadVehicleStatus()
    }, time)
    intervalRef.current.loadStationStatus = setInterval(() => {
      loadStationStatus()
    }, 1000 * 30)
    intervalRef.current.loadEarlyWarning = setInterval(() => {
      loadEarlyWarning()
    }, 1000 * 30)
  }

  /**
   * @function
   * @desc 初始化列车头上半部分展示类型
   */
  const initTrainHalfCircleTopType = () => {
    const trainType = Storage.get(storageEnum.LINETRAINNUMSHOW)
    if (!trainType) {
      /** 默认展示 车号 */
      Storage.set(storageEnum.LINETRAINNUMSHOW, 'train_num_act')
    }
  }

  /**
   * @function
   * @desc 退出登录
   */
  const handleExit = () => {
    confirm({
      title: '提示',
      icon: <ExclamationCircleFilled />,
      content: '是否确认退出登录？',
      cancelText: '取消',
      okText: '确认',
      async onOk() {
        await api.deleteDisplayLogOut()
        setTimeout(() => {
          appStore.appLogOut()
          navigate({ pathname: '/' }, { replace: true })
        }, 500)
      },
      onCancel() {},
    })
  }
  // 创建一个倒计时的Modal

  const initializeAuth = async () => {
    try {
      setIsAuthLoading(true)
      // 使用 performance API 检查是否是页面刷新
      const isPageRefresh = performance.navigation
        ? performance.navigation.type === 1
        : window.performance
            .getEntriesByType('navigation')
            .some((nav) => (nav as PerformanceNavigationTiming).type === 'reload')
      let authResponse
      if (isPageRefresh) {
        // 页面刷新时，先注销显示令牌再获取新的授权
        await api.deleteDisplayLogOut()
        console.log('成功注销之前的显示令牌')
        authResponse = await api.getDisplayAuth()
      } else {
        // 首次加载时，直接获取授权
        authResponse = await api.getDisplayAuth()
        console.log('首次加载：获取显示授权成功', authResponse)
      }
      if (authResponse?.data?.token === 'Denied') {
        appStore.setAuthStatus('Denied')
        // 获取当前环境的 baseURL
        const baseUrl = window.location.origin // 获取当前域名和端口
        // 倒计时逻辑 - 提前声明timer变量
        let countdown = 5
        let timer: NodeJS.Timeout

        // 创建一个倒计时的Modal
        const countdownModal = Modal.warning({
          title: '授权提示',
          content: (
            <div style={{ fontSize: '20px', textAlign: 'center', margin: '20px 0' }}>
              已有打开的协同中心，页面将在<span style={{ fontWeight: 'bold', color: '#ff4d4f' }}>{countdown}</span>
              秒后关闭
            </div>
          ),
          centered: true,
          maskClosable: false,
          closable: false,
          footer: (
            <div style={{ textAlign: 'center' }}>
              <Button
                type="primary"
                danger
                onClick={() => {
                  clearInterval(timer) // 清除倒计时
                  countdownModal.destroy() // 关闭modal
                  window.location.reload() // 刷新页面
                }}>
                强制刷新
              </Button>
            </div>
          ),
          width: 500,
        })

        // 开始倒计时
        timer = setInterval(() => {
          countdown -= 1
          if (countdown <= 0) {
            clearInterval(timer)
            // 关闭Modal
            countdownModal.destroy()
            // 尝试关闭窗口
            window.close()
            // 如果 window.close() 失败，则重定向到当前环境的baseURL
            setTimeout(() => {
              window.location.href = baseUrl
            }, 100)
          } else {
            // 更新Modal内容
            countdownModal.update({
              content: (
                <div style={{ fontSize: '20px', textAlign: 'center', margin: '20px 0' }}>
                  已有打开的协同中心，页面将在<span style={{ fontWeight: 'bold', color: '#ff4d4f' }}>{countdown}</span>
                  秒后关闭
                </div>
              ),
            })
          }
        }, 1000)

        // 直接返回拒绝状态，不再执行后续代码
        return { authStatus: 'denied' }
      }
      // 授权成功
      appStore.setAuthStatus(null)
      if (authResponse?.data?.token) {
        appStore.setDisplayToken(authResponse.data.token)
      }
      return { ...authResponse, authStatus: 'granted' }
    } catch (error) {
      console.error('初始化授权过程中出现错误:', error)
      throw error
    } finally {
      setIsAuthLoading(false)
    }
  }
  // 修改initPageInfo确保返回Promise
  const initPageInfo = async () => {
    /** 初始化车头展示信息 */
    initTrainHalfCircleTopType()

    /** 初始化，不展示路线图 */
    lineStore.setShowLineChart(false)

    try {
      /**
       * @desc 因为定时器延后执行，所有有些方法必须在最开始执行一遍
       */
      await loadFirstRenderData()

      /** 加载定时数据 */
      loadIntervalData()

      setTimeout(() => {
        appStore.updateResizeChange()
      }, 1000 * 5)
    } catch (error) {
      console.error('页面初始化数据加载失败:', error)
      throw error // 重新抛出错误使外部可以捕获
    }
  }
  const initialize = async () => {
    try {
      // 1. 首先进行授权初始化
      const authResult = await initializeAuth()

      // 如果授权被拒绝，直接返回，不执行后续代码
      if (authResult?.authStatus === 'denied') {
        console.log('授权被拒绝，终止初始化流程')
        return
      }
      // 2. 授权完成后，执行页面初始化
      await initPageInfo()
      // 3. 设置时间更新定时器
      intervalRef.current.timeInterval && clearInterval(intervalRef.current.timeInterval)
      intervalRef.current.timeInterval = setInterval(() => {
        updateCurrentTime()
      }, 1000 * 30)
    } catch (error) {
      console.error('初始化过程出现错误:', error)
      message.error('系统初始化失败，请刷新页面重试')
    }
  }
  useEffect(() => {
    const handleBeforeUnload = (event) => {
      const token = Storage.get(storageEnum.TOKEN)
      const displayToken = appStore.displayToken
      console.log(displayToken, 'displayToken')

      if (displayToken) {
        try {
          // 优先尝试使用 fetch 配合 keepalive
          if ('fetch' in window) {
            fetch('/prod-api/position/display/displayLogOut?displayType=collaborativeScreen', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                Authorization: token,
              },
              body: JSON.stringify({ displayType: 'collaborativeScreen', displayToken }),
              keepalive: true, // 这个选项确保即使页面卸载，请求也会继续发送
            }).catch((e) => console.error('Fetch 请求失败:', e))
          }
          // 备用方案：使用 sendBeacon（不支持自定义请求头，但可用于简单发送）
          else if (navigator.sendBeacon) {
            const success = navigator.sendBeacon(
              '/prod-api/position/display/displayLogOut?displayType=collaborativeScreen&token=' +
                encodeURIComponent(token),
              JSON.stringify({ displayType: 'collaborativeScreen', displayToken })
            )
            if (!success) {
              throw new Error('sendBeacon 请求发送失败')
            }
          } else {
            // 最后备用方案：同步 XHR
            const xhr = new XMLHttpRequest()
            xhr.open('POST', '/prod-api/position/display/displayLogOut?displayType=collaborativeScreen', false)
            xhr.setRequestHeader('Authorization', token)
            xhr.setRequestHeader('Content-Type', 'application/json')
            xhr.send(JSON.stringify({ displayType: 'collaborativeScreen', displayToken }))
          }
        } catch (e) {
          console.error('注销请求发送失败:', e)
        }
      }
    }
    window.addEventListener('beforeunload', handleBeforeUnload)
    initialize()
    window.addEventListener('resize', listenResize)
    return () => {
      clearInterval(intervalRef.current.timeInterval!)
      clearInterval(intervalRef.current!.loadAtsStatus!)
      clearInterval(intervalRef.current!.loadyardDriverStatus!)
      clearInterval(intervalRef.current!.loadWaitingDriverStatus!)
      clearInterval(intervalRef.current!.loadVehicleStatus!)
      clearInterval(intervalRef.current!.loadStationStatus!)
      clearInterval(intervalRef.current!.loadEarlyWarning!)
      window.removeEventListener('resize', listenResize)
      window.removeEventListener('beforeunload', handleBeforeUnload)
      // 组件卸载时也调用注销 API
      const displayToken = appStore.displayToken
      if (displayToken) {
        api.deleteDisplayLogOut().catch((error) => {
          console.error('组件卸载时注销显示令牌失败:', error)
        })
      }
    }
  }, [])

  const handleToggleInfoTrainList = (bool: boolean) => {
    setIsInfoTrainListExpand(bool)
  }
  const handleOpenDialog = () => {
    setIsOpenDialog(true)
  }
  const handleCancelDialog = () => {
    setIsOpenDialog(false)
  }

  return (
    <div className={styles.Monitoring}>
      <div
        className={classNames(styles.lineChart, {
          [styles.lineChartNoBtoom]: shrink.bottom,
        })}>
        <div className={styles.lineChartHead}>
          <div className={styles.lineChartHeadLeft}>
            <img src={usePicture('companyLogo')} />
            <img className={styles.lineSelectImg} src={lineInfo.imgSrc} onClick={handleShowSelectLine} />
            {lineSelectProps.show && (
              <LineSelect
                {...lineSelectProps}
                onClose={() => handleCloseLineSelect()}
                onComplete={(res) => handleCompleteLineSelect(res)}
              />
            )}
          </div>
          <div className={styles.lineChartHeadCenter}>
            <p>上海{Number(lineInfo.lineCode)}号线运营协同中心</p>
          </div>
          <div className={styles.lineChartHeadRight}>
            <span className={styles.lineChartHeadRightTime}>系统时间：{currentTime}</span>
            <span className={styles.lineChartHeadRightIconInfo} onClick={() => handleToggleScreen()}>
              <Tooltip placement="bottom" title={`${isFullscreen ? '展开' : '收缩'}`}>
                {isFullscreen ? <IconFont type="icon-shrink-screen" /> : <IconFont type="icon-fullscreen" />}
              </Tooltip>
            </span>
            <span className={styles.lineChartHeadRightIconInfo} onClick={() => handleShowLineSetting()}>
              <SettingOutlined />
            </span>
            <span className={styles.lineChartHeadRightIconInfo} onClick={() => handleShowInfo()}>
              <IconFont type="icon-info" />
            </span>
            <span className={styles.lineChartHeadRightIconExit} onClick={() => handleExit()}>
              <IconFont type="icon-exit" />
            </span>
          </div>
        </div>
        <div className={styles.lineChartContent}>
          <div
            className={classNames(styles.lineChartContentLeft, styles.transition, {
              [styles.hideLeft]: shrink.left,
              [styles.showLeft]: !shrink.left,
              [styles.expandLineChartContentLeft]: isInfoTrainListExpand,
            })}>
            <InfoTrainList isHide={shrink.right} onToggleExpand={(bool: boolean) => handleToggleInfoTrainList(bool)} />
          </div>
          <div className={styles.lineChartContentCenter}>
            {lineStore.showLineChart.visible && <LineCoreChart />}

            <LineATS />
          </div>
          <div
            className={classNames(styles.lineChartContentRight, styles.transition, {
              [styles.hideRight]: shrink.right,
              [styles.showRight]: !shrink.right,
            })}>
            <div className={styles.mixinTitle}>
              <div className={styles.mixinTitleIcon}>{/* <IconFont type="icon-train2" /> */}</div>
              <div className={styles.mixinTitleContent}>警告与发布信息</div>
            </div>
            {/* 日期天气 */}
            <InfoWarningPublish />
            {/* 公告与通知 */}
            <InfoPublicNotice />
            {/* 发布调令 */}
            <InfoPublishTransfer />
          </div>
        </div>
        <div
          className={classNames(styles.lineChartBottom, styles.transition, {
            [styles.hideBottom]: shrink.bottom,
            [styles.showBottom]: !shrink.bottom,
          })}>
          {/* 车辆行驶信息 */}
          <InfoDriverInfo />
          {/* 应急事件信息 */}
          <InfoEmergencyEvent />
          {/* 应急处置建议 */}
          <InfoEmergencySuggestion />
        </div>

        {lineSettingProps.show && (
          <LineSetting
            onCancel={() => handleCloseLineSetting()}
            onComplete={(res: any) => handleCompleteLineSetting(res)}
          />
        )}

        {lineStore.showTrainDriverInfo.show && <LineDriverInfo onClose={() => {}} onEmit={() => {}} />}
      </div>
      <FloatButton
        className="float_wrap"
        onClick={handleOpenDialog}
        // description="AI"
        icon={<img src={ai} alt="avatar" width={'30px'} height={'28px'} />}
        type="primary"
        style={{ insetInlineEnd: 24 }}
      />
      <AIChatModal open={isOpenDialog} onCancel={handleCancelDialog} />
    </div>
  )
}

export default observer(Monitoring)
