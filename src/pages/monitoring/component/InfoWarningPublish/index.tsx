import IconFont from '@/components/icon-font'
import lineStore from '@/store/lineStore'
import dayjs from 'dayjs'
import { Button, Empty } from 'antd'
import { Storage } from '@/utils/storage'
import { storageEnum } from '@/service/enum/storageEnum'
import EditModal from './editModal'
import styles from './index.scss'
import clearDayPng from '@/assets/img/monitoring/lineChartContentRight/clearDay.png'
import typhoonPng from '@/assets/img/monitoring/lineChartContentRight/typhoon.png'
import warningPng from '@/assets/img/monitoring/lineChartContentRight/warning.png'
import { useEffect, useMemo, useState } from 'react'
import classNames from 'classnames'
import { IPromiseData, IResponse, loadDutyList } from './api'
import { CheckOutlined, CloseOutlined } from '@ant-design/icons'
import ScrollBoard from '@/components/datav/scroll-board'

interface Props {
  [key: string]: any
}
interface IProps {
  todayData: {
    dutyToday: IResponse['dutyToday']
  }
  /** 今日运行图 */
  dutyList: Array<{
    dutyName: string
    onDuty: boolean
    teamLeader: string
    teamName: string
  }>
  runningPlan: IResponse['runningPlan']
  [key: string]: any
}

interface INoticeInfo {
  dataTime: dayjs.Dayjs
  content: string
}

const getDefaultData = () => {
  const data = Storage.get(storageEnum.InfoWarningPublish)
  if (data) {
    return data
  } else {
    return {
      dataTime: dayjs(),
      // 我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容
      content: '',
    }
  }
}

const useNoData = false

const InfoWarningPublish: React.FC<Props> = (props) => {
  const [editModalProps, setEditModalProps] = useState<{
    show: boolean
  }>({
    show: false,
  })
  const [noticeInfo, setNoticeInfo] = useState<INoticeInfo>(getDefaultData())
  const [dutyList, setDutyList] = useState<IResponse['dutyList']>([])
  useEffect(() => {
    loadData()
  }, [])
  const loadData = async () => {
    Promise.all([loadDutyList()]).then((res) => {
      handlePromiseResponse(res)
    })
  }
  const handlePromiseResponse = (responseList: IPromiseData[]) => {
    responseList.forEach((response) => {
      const { type, value } = response
      if (type === 'DutyList') {
        /** 今日当班 */
        console.log(value, 'value')

        setDutyList(value)
      }
    })
  }
  const buildDutyItem = (dutyItem: IProps['dutyList'][0], index: number) => {
    return (
      <div className={styles['carousel-autoplay__item']} key={index}>
        <div className={styles['autoplay-item__top']}>
          {dutyItem.onDuty ? (
            <div className={styles['btn_right']}>
              <CheckOutlined />
            </div>
          ) : (
            <div className={styles['btn_wrong']}>
              <CloseOutlined />
            </div>
          )}
          <span className={styles['dutyName']}>{dutyItem.dutyName}</span>
          <span className={styles['teamName']}>{dutyItem.teamName}</span>
          <span className={styles['teamLeader']}>{dutyItem.teamLeader}</span>
        </div>
      </div>
    )
  }
  return (
    <div className={styles.InfoWarningPublish}>
      <div className={styles.warning}>
        <div className={styles.warningTop}>
          <div className={styles.warningTopLeft}>
            <img alt="clearDay" src={clearDayPng} />
            <p>晴</p>
            <p>15℃/30℃</p>
          </div>
          <div className={styles.warningTopRight}>
            <img alt="typhoon" src={typhoonPng} />
            <p>上海气象局发布未来3小时候天气晴朗，西风3级。</p>
          </div>
        </div>

        <div
          className={classNames(styles.warningBottom, {
            [styles.noDatawarningBottom]: !noticeInfo.content,
          })}
          //   onClick={() => {
          //     setEditModalProps({ show: true })
          //   }}
        >
          <div className={styles['carousel-list']}>
            <ScrollBoard id="ScrollBoard_Carousel" start={0} stepTime={1000 * 1} stepCount={dutyList.length}>
              {dutyList.map((dutyItem, index) => buildDutyItem(dutyItem, index))}
              {/* {noticeList.map((notice, index) => {
                return (
                  <>
                    <div className={styles.noticeItem} key={index}>
                      <span className={styles.noticeItemTag}>{noticeTypeEnum[notice.noticeType] || '公告'}</span>
                      <span className={styles.noticeItemTxt}>{notice.noticeContent}</span>
                      <span className={styles.noticeItemTime}>{dayjs(notice.updateTime).format('M月D日')}</span>
                    </div>
                    <div className={styles.noticeItemBottom} />
                  </>
                )
              })} */}
            </ScrollBoard>
            <div className={styles[` ${dutyList.length > 5 ? 'scroll' : ''}`]}>
              {/* {dutyList.map((dutyItem, index) => buildDutyItem(dutyItem, index))} */}
            </div>
          </div>
          {/* {noticeInfo.content ? (
            <>
              <span className={styles.warningIcon}>
                <img src={warningPng} />
              </span>
              <div className={styles.warningContent}>
                <span>{dayjs(noticeInfo.dataTime).format('M月D日-HH:mm:ss')}</span>
                <span>{noticeInfo.content}</span>
              </div>
            </>
          ) : (
            <>
              <Empty
                imageStyle={{
                  width: '2.5vw',
                }}
                className={styles.empty}
                description="暂无数据"
              />
            </>
          )} */}
        </div>
      </div>

      {editModalProps.show && (
        <EditModal
          onClose={() => {
            setEditModalProps({ ...editModalProps, show: false })
          }}
          onComplete={(info: INoticeInfo) => {
            setNoticeInfo(info)
            Storage.set(storageEnum.InfoWarningPublish, info)
            setEditModalProps({ ...editModalProps, show: false })
          }}
          noticeInfo={noticeInfo}
        />
      )}
    </div>
  )
}

export default InfoWarningPublish
