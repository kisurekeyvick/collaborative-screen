import React, { FC, useEffect, useState, useMemo, useRef } from 'react'
import { Button, Modal, Table, Spin, Form, Input, FormProps, Select, message } from 'antd'
import lineStore from '@/store/lineStore'
import { ExclamationCircleOutlined } from '@ant-design/icons'
import { LoadingOutlined } from '@ant-design/icons'
import { lineApi, api } from '@/api'
import SvgPersonInfoTrain from '@/assets/img/collaborative/svg-personInfo-train.png'
import { observer } from 'mobx-react-lite'
import { CloseCircleOutlined } from '@ant-design/icons'
import {
  user_status_display,
  skill_level_display,
  star_rating_display,
  management_level_display,
  videoPull,
} from './config'
import './index.scss'
import TextArea from 'antd/lib/input/TextArea'
import dayjs from 'dayjs'
import { Storage } from '@/utils/storage'
import { storageEnum } from '@/service/enum/storageEnum'
import DriverRadarChart from './DriverRadarChart'
interface IProps {
  onClose: Function
  onEmit: Function
  [key: string]: any
}

type FieldType = {
  elecType: string
  lineCode: string
  trainCode: string
  platformCode: string
  content: string
  type: string
  name: string
}

const NestedComponent: FC<IProps> = (props) => {
  //   if (!isVisible) return null;
  return <div>嵌套子组件内容</div>
}
const LineDriverInfo: FC<IProps> = (props) => {
  console.log(lineStore.showTrainDriverInfo, 'lineStore.showTrainDriverInfo')

  const [loading, setLoading] = useState<boolean>(false)
  const [driverInfo, setDriverInfo] = useState<any>({})
  const { payload, show } = lineStore.showTrainDriverInfo
  const [isModalOpen, setIsModalOpen] = useState(false)

  //
  const [disableObj, setdisableObj] = useState<{
    displatformCode: boolean
    distrainCode: boolean
  }>({
    displatformCode: true,
    distrainCode: false,
  })

  const [form] = Form.useForm()
  /** 表单数据 */
  const [formValue, setFormValue] = useState<any>({})
  const [lineList, setLineList] = useState<any>([])
  const [elecOrderTemplateList, setElecOrderTemplateList] = useState<any>([])
  const [trainCodeList, setTrainCodeList] = useState<any>([])
  const [platformList, setPlatformList] = useState<any>([])
  const [sceneList, setSceneList] = useState<any>([])
  const [futurePlatforms, setFuturePlatforms] = useState<any>([])
  const [templateStr, setTemplateStr] = useState<string>()
  const [needFilds, setNeedFilds] = useState<any>([])
  const [templateForm, setTemplateForm] = useState<any>({})
  const [lastrecordData, setLastrecordData] = useState<any>({})
  const [lastrecord, setLastrecord] = useState<any>()
  const [fieldMap, setFieldMap] = useState<any>({
    station: 'station',
    command_number: 'orderNumber',
    train_number: 'trainNumber',
    operation_mode: 'closeInMode',
    rate_limiting: 'speedlimit',
    atp_operation: 'cutATP',
    operational_shutdown: 'driveMode',
  })

  /**
   * @function
   * @desc 关闭弹窗
   */
  const handleCancel = () => {
    lineStore.setShowTrainDriverInfo({
      show: false,
      payload: null,
    })

    props.onClose()
  }

  /**
   * @function
   * @desc 加载数据
   */
  const loadData = () => {
    setLoading(true)

    api
      .loadUserInfo({
        data: {
          line: lineStore.lineCode,
          userName: payload?.userCode,
        },
      })
      .then((res) => {
        const {
          status,
          dept,
          trainCode,
          carriageCode,
          workingTimeByDay,
          workingTimeByWeek,
          serviceLength,
          mileageByDay,
          mileageByMonth,
          mileageInAll,
          skillLevel,
          phoneNumber,
          managementLevel,
          starRating,
          accumulatedSafetyMiles,
        } = res?.data || {}

        setDriverInfo(res.data)
      })
      .finally(() => {
        setLoading(false)
      })
  }
  const getLineList = async () => {
    let res = await lineApi.getLineList()
    let list = [...res.data]
    setLineList(list)
  }
  const getTrainCode = async (value: string) => {
    let res = await lineApi.getTrainCode({
      lineCode: value,
      deleteFlag: 0,
    })
    let list = res.rows.map((item: { trainCode: string }) => {
      return { label: item.trainCode, value: item.trainCode }
    })
    setTrainCodeList(list)
  }

  const getPlatformList = async (value: string) => {
    let res = await lineApi.getPlatformList({
      lineCode: value,
      deleteFlag: 0,
    })
    let list = [...res.rows]
    setPlatformList(list)

    return list
  }
  const getSceneList = async (value: string) => {
    let res = await lineApi.getElecOrderTemplateList({
      lineCode: value,
      deleteFlag: 0,
      type: 'scene',
      elecType: '口头',
    })
    let list = [...res.rows]
    setSceneList(list)
  }
  const getElecOrderTemplateList = async (data: { lineCode: string; parentId: string }) => {
    let res = await lineApi.getElecOrderTemplateList({
      lineCode: data.lineCode,
      deleteFlag: 0,
      type: 'template',
      parentId: data.parentId,
      trainCode: form.getFieldValue('trainCode'),
    })
    let list = [...res.rows]
    setElecOrderTemplateList(list)
  }
  const videoSend = async () => {
    let userName = payload?.userCode
    let query = { userName: userName }
    let respone = await lineApi.sendVideoPullPush(query)
    let lineCode: string = lineStore.lineCode
    let url = videoPull[lineCode]
    if (respone.code == 200) {
      window.open(url)
    }
  }
  /**
   * @function
   * @desc 发送调令
   */
  const sendTransfer = () => {
    setIsModalOpen(true)
  }
  const handleOkModal = () => {
    setIsModalOpen(false)
  }

  const handleCancelModal = () => {
    setIsModalOpen(false)
  }
  const error = (msg: string) => {
    message.error(`${msg + '  为空，会导致下发失败'}`)
  }
  const confirm = (data: object) => {
    Modal.confirm({
      title: '',
      icon: <ExclamationCircleOutlined />,
      content: '当前命令号已存在，请确认是否强制下发！',
      okText: '确认',
      cancelText: '取消',
      async onOk() {
        let query = { ...data, force: true }
        let respone = await lineApi.sendElecOrderTemplate(query)
        if (respone.code == 200) {
          message.success('发送成功')
          setIsModalOpen(false)
        }
      },
      onCancel() {},
    })
  }

  const onFinish: FormProps<FieldType>['onFinish'] = async (values) => {
    const userInfo = Storage.get(storageEnum.USERINFO)
    let driverInfo = await lineApi.getOrderReceiver({
      trainCode: values.trainCode,
      deleteFlag: 0,
      lineCode: values.lineCode,
    })
    let { nickName, userName } = driverInfo.data[0]
    let sceneName: string = sceneList?.filter((item: any) => item.id === values.type)[0]?.name
    let platformName
    if (values.platformCode) {
      platformName = platformList?.filter((item: any) => item.platformCode == values.platformCode)[0].platformName
    }
    let data: any = {
      lineCode: values.lineCode,
      sceneId: values.type,
      sceneName,
      templateId: values.name,
      orderContent: values.content,
      orderState: '已下发',
      commanderUserName: userInfo.user.userName,
      driverUserName: userName,
      driverNickName: nickName,
      trainCode: values.trainCode,
      elecTypeForCurrentDriver: '未读',
      platformCode: values.platformCode,
      platformName: platformName ? platformName : null,
      orderSendTarget: values.trainCode ? 'trainCode' : 'platformCode',
      elecOrderId: templateForm.orderNumber,
      elecType: values.elecType,
    }
    let emptyValues = getObjValue({ ...data })
    if (emptyValues && emptyValues.length) {
      let msg = emptyValues.join(',')
      error(msg)
      return
    } else {
      let query = { ...data, force: false }
      let res = await lineApi.sendElecOrderTemplate(query)
      if (res.code === 200) {
        if (res.msg == '当前命令号已存在，请确认是否强制下发！') {
          confirm(data)
        } else {
          message.success('发送成功')
          setIsModalOpen(false)
        }
      }
    }
  }
  const getObjValue = (obj: any) => {
    let emptyValues: any = {}
    let valueKey: any = {
      lineCode: '线路号',
      sceneld: '场景',
      sceneName: '场景名称',
      templateId: '模板',
      orderContent: '调令内容',
      orderState: '调令状态',
      commanderUserName: '下发调令的调度员工号',
      driverUserName: '接收调令的司机工号',
      driverNickName: '接收调令的司机姓名',
      trainCode: '下发车号',
      orderSendTarget: '调令下发的目标',
      elecType: '调令类型',
      elecOrderId: '命令号',
      platformCode: '下发站台编号',
      platformName: '下发站台名称',
    }
    delete obj.force
    Object.keys(obj).forEach((key) => {
      if (!obj[key] || (Array.isArray(obj[key]) && obj[key].length === 0)) {
        emptyValues[key] = obj[key]
      }
    })
    if (!(emptyValues.trainCode && emptyValues.platformCode)) {
      delete emptyValues.trainCode
      delete emptyValues.platformCode
      delete emptyValues.platformName
    }
    let emptyValuesInChinese = []
    for (let key in emptyValues) {
      if (valueKey[key] !== undefined) {
        emptyValuesInChinese.push(valueKey[key])
      }
    }

    return emptyValuesInChinese
  }
  const getMileageValue = (value = 0) => {
    return (value / 1000).toFixed(0)
  }
  const handleStr = (value: string) => {
    // 现将&后面的英文替换成***
    let str = value.replace(/&[^RMF][^ATP][^切除APT][a-zA-Z]+/g, '***')
    // 再删掉&符号
    str = str.replace(/&/g, '')
    return str
  }
  const handleFormChange = async (event: any, field: string) => {
    if (field == 'lineCode') {
      resetContent()
      getTrainCode(event)
      getPlatformList(event)
      getSceneList(event)
      getLatestElecOrder(event)
      form.setFieldsValue({
        [field]: event,
        platformCode: '',
        trainCode: '',
        name: '',
        type: '',
      })
      setFormValue({ ...formValue })
    } else if (field == 'trainCode') {
      resetContent()
      if (event) {
        setdisableObj({
          displatformCode: true,
          distrainCode: false,
        })
        form.setFieldsValue({
          [field]: event,
          platformCode: '',
          name: '',
          type: '',
        })
        setFormValue({ ...formValue })
      } else {
        setdisableObj({
          displatformCode: false,
          distrainCode: false,
        })
        form.setFieldsValue({
          [field]: event,
          name: '',
          type: '',
        })
        setFormValue({ ...formValue })
      }
    } else if (field == 'platformCode') {
      if (event) {
        resetContent()
        setdisableObj({
          displatformCode: false,
          distrainCode: true,
        })
        form.setFieldsValue({
          [field]: event,
          trainCode: '',
          name: '',
          type: '',
        })
        setFormValue({ ...formValue })
      } else {
        setdisableObj({
          displatformCode: false,
          distrainCode: false,
        })
        form.setFieldsValue({
          [field]: event,
          name: '',
          type: '',
        })
        setFormValue({ ...formValue })
      }
    } else if (field == 'type') {
      resetContent()
      getElecOrderTemplateList({
        lineCode: form.getFieldValue('lineCode'),
        parentId: event,
      })
      form.setFieldsValue({
        [field]: event,
        name: '',
      })
      setFormValue({ ...formValue })
    } else if (field == 'name') {
      resetContent()
      let futurePlatforms = elecOrderTemplateList?.filter((item: any) => item.id == event)[0]?.futurePlatforms
      setFuturePlatforms([...futurePlatforms])
      let templateType = JSON.parse(JSON.stringify(elecOrderTemplateList)).filter((item: any) => item.id === event)[0]
      let templateContent = templateType.content
      setTemplateStr(templateContent)
      let str = JSON.parse(JSON.stringify(templateContent))
      let content = handleStr(str)
      let needFilds = JSON.parse(JSON.stringify(templateType.arr))
      let formFilds: any = {}
      needFilds.forEach((item: any) => {
        formFilds[item.value] = item.defaultValue
        if (event == '4900') {
          formFilds.trainCode = form.getFieldValue('trainCode') ? form.getFieldValue('trainCode') : driverInfo.trainCode
          formFilds.time = dayjs(new Date()).format('YYYY-MM-DD  HH:mm')
        } else {
          formFilds.orderNumber = lastrecordData.elecOrderId
          formFilds.trainCode = form.getFieldValue('trainCode') ? form.getFieldValue('trainCode') : driverInfo.trainCode
        }
      })
      console.log(needFilds, 'needFilds')

      setTemplateForm({ ...formFilds })
      setNeedFilds([...needFilds])
      let arr = JSON.parse(JSON.stringify(needFilds))
      arr = arr.map((item: any) => item.type)
      arr = [...new Set(arr)]
      arr = arr.filter((item: any) => item.type != 'trainCode')
      form.setFieldsValue({
        [field]: event,
        content: content,
      })
      getStrOptions(arr, needFilds, futurePlatforms)
      setFormValue({ ...formValue })
    }
  }
  const apiMap: any = {
    station: () => getStationOptions(),
    orderNumber: (type = 'command_number') => getDictTypeOptions(type),
    trainNumber: (type = 'train_number') => getDictTypeOptions(type),
    closeInMode: (type = 'operation_mode') => getDictTypeOptions(type),
    speedlimit: (type = 'rate_limiting') => getDictTypeOptions(type),
    cutATP: (type = 'atp_operation') => getDictTypeOptions(type),
    driveMode: (type = 'operational_shutdown') => getDictTypeOptions(type),
  }
  const getDictTypeOptions = async (type: string) => {
    let data = { type: type }
    let res = await lineApi.getDicts(data)
    let options = res.data.map((item: any) => ({
      id: item.dictValue,
      label: item.dictLabel,
      value: item.dictValue,
    }))
    return [[fieldMap[type]], options]
  }
  const getStationOptions = async () => {
    let station
    if (futurePlatforms && futurePlatforms.length) {
      let list = futurePlatforms
      list = list.map((item: any) => {
        let obj: any = {}

        obj.label = item.stationName + '上行'
        obj.value = item.stationName + '上行'
        obj.id = item.id + obj.value
        let obj2: any = {}
        obj2.id = item.id
        obj2.label = item.stationName + '下行'
        obj2.value = item.stationName + '下行'
        obj.id = item.id + obj.value
        return [obj, obj2]
      })
      station = [...list.flat()]
    } else {
      let lineCode = form.getFieldValue('lineCode')
      let res: any = await getPlatformList(lineCode)
      station = [...res]
      station = station.map((item) => {
        if (item.stationName && item.stationName != 'undefined' && item.directionFlag == 0) {
          return {
            id: item.id,
            label: item.stationName + '站上行',
            value: item.stationName + '站上行',
          }
        } else if (item.stationName && item.stationName != 'undefined' && item.directionFlag == 1) {
          return {
            id: item.id,
            label: item.stationName + '站下行',
            value: item.stationName + '站下行',
          }
        } else if (item.platformCode.includes('PF_HQZ_VP')) {
          return {
            id: item.id,
            label: item.stationName + '折返线',
            value: item.stationName + '折返线',
          }
        } else {
          return {
            id: item.id,
            label: item.platformName,
            value: item.platformName,
          }
        }
      })
    }
    let obj: any = {}
    station = station.reduce((cur, next) => {
      obj[next.value] ? '' : (obj[next.value] = true && cur.push(next))
      return cur
    }, [])
    return ['station', station]
  }
  const lineListValue = (futurePlatformsList: any) => {
    let list = futurePlatformsList
    list = list.map((item: any) => {
      let obj: any = {}

      obj.label = item.stationName + '上行'
      obj.value = item.stationName + '上行'
      obj.id = item.id + obj.value
      let obj2: any = {}
      obj2.id = item.id
      obj2.label = item.stationName + '下行'
      obj2.value = item.stationName + '下行'
      obj.id = item.id + obj.value
      return [obj, obj2]
    })
    return [...list.flat()]
  }
  // 提取需要查询接口的字段
  const getStrOptions = async (fildsArr: string[], needFilds: any[], futurePlatformsList: any[]) => {
    let promises = fildsArr.map((f: any) => apiMap[f]).filter(Boolean)
    let res = await Promise.allSettled(promises.map((p: any) => p()))
    let obj: any = {}
    res.forEach((r) => {
      if (r.status == 'fulfilled') {
        let [name, value] = r?.value || []
        if (name) obj[name] = value
      }
    })
    let needFildsList: any = [...needFilds]
    needFildsList = needFildsList.map((item: any) => {
      item.class = null
      if (item.value == 'startStation' || item.value == 'endStation') {
        if (item.value == 'startStation') item.label = '起始区段'
        item.class =
          item.value == 'startStation'
            ? 'station startStation startStation_left'
            : 'station startStation startStation_right'
      } else if (item.value == 'targetStartStation' || item.value == 'targetEndStation') {
        if (item.value == 'targetStartStation') item.label = '结束区段'
        item.class =
          item.value == 'targetStartStation'
            ? 'station targetStation targetStartStation_left'
            : 'station targetStation targetStartStation_right'
      } else {
        item.class = item.value
      }
      if (item.type == 'station') {
        if (futurePlatformsList && futurePlatformsList.length) {
          let list = lineListValue(futurePlatformsList)
          return {
            ...item,
            options: list || [],
          }
        } else {
          return {
            ...item,
            options: obj[item.type] || [],
          }
        }
      } else {
        return {
          ...item,
          options: obj[item.type] || [],
        }
      }
    })

    let needFildsListFilter = needFildsList.filter((item: any) => item.type != 'trainCode')
    setNeedFilds([...needFildsListFilter])
  }
  const getLatestElecOrder = async (value: string) => {
    if (value) {
      let data: { lineCode: string; elecType: string } = {
        lineCode: value,
        elecType: '口头',
      }
      let res = await lineApi.getLatestElecOrder(data)
      let lastData = { ...res?.data, ...lastrecordData }
      setLastrecordData(lastData)
      if (res.data != '当天暂无历史调令记录信息') {
        let lastrecord = (
          <div className="lastrecord_wrap">
            <div>上次调令号：{res.data.elecOrderId}</div>
            <div> 调令下发时间：{res.data.orderSendTime}</div>
          </div>
        )
        setLastrecord(lastrecord)
        let orderId = res.data.elecOrderId == 200 ? '101' : `${Number(res.data.elecOrderId) + 1}`
        let lastData = { elecOrderId: orderId, ...lastrecordData }
        setLastrecordData(lastData)
      } else {
        setLastrecord(res.data)
        setLastrecordData({ elecOrderId: '101', ...lastrecordData })
      }
    } else {
      setLastrecord('')
    }
  }
  const handleTemFormChange = (event: any, field: string) => {
    setTemplateForm({ ...templateForm, [field]: event })
  }
  const upDateTemplate = (templateForm: any, newStr: any) => {
    if (newStr && newStr != undefined) {
      let str: any = newStr
      let temData = { ...templateForm }
      for (let key in temData) {
        if (str.indexOf(key) > -1) {
          if (key == 'endStation' || key == 'targetEndStation') {
            if (temData[key] != '无') {
              str = str.replace(new RegExp(key, 'g'), '至' + temData[key])
            } else {
              str = str.replace(new RegExp(key, 'g'), '')
            }
          } else {
            str = str.replace(new RegExp(key, 'g'), temData[key])
          }
        }
      }
      let v = handleStr(str)
      form.setFieldsValue({
        content: v,
      })
      setFormValue({ ...formValue })
    }
  }
  const resetTemplateForm = () => {
    setFormValue({})
    setElecOrderTemplateList([])
    setTrainCodeList([])
    setPlatformList([])
    setSceneList([])
    setFuturePlatforms([])
    setTemplateStr('')
    setNeedFilds([])
    setTemplateForm({})
    setLastrecordData({})
    setLastrecord('')
    setdisableObj({
      displatformCode: true,
      distrainCode: false,
    })
    form.resetFields()
  }
  const resetContent = () => {
    setTemplateStr('')
    setNeedFilds([])
    setTemplateForm({})
    form.setFieldsValue({
      content: '',
    })
    setFormValue({ ...formValue })
  }

  useEffect(() => {
    if (!isModalOpen) {
      resetTemplateForm()
    }
  }, [isModalOpen])
  useEffect(() => {
    if (isModalOpen && needFilds && templateForm) {
      upDateTemplate(templateForm, templateStr)
    }
  }, [isModalOpen, templateForm, templateStr])

  useEffect(() => {
    if (isModalOpen) {
      form.setFieldsValue({
        lineCode: lineStore.lineCode,
        elecType: '口头',
        trainCode: driverInfo.trainCode,
      })
      getTrainCode(lineStore.lineCode)
      getPlatformList(lineStore.lineCode)
      getSceneList(lineStore.lineCode)
      getLatestElecOrder(lineStore.lineCode)
    }
  }, [isModalOpen])
  useEffect(() => {
    if (show) {
      loadData()
      getLineList()
    }
  }, [show])

  /**
   * @function
   * @desc 获取状态信息
   * @param driverInfo
   * @returns
   */
  const getUserStatusDisplay = (driverInfo: any) => {
    const target = user_status_display[driverInfo?.status]
    return target
  }

  /**
   * @function
   * @desc 获取司机分层管理信息
   * @param driverInfo
   * @returns
   */
  const getManageLevelDisplay = (driverInfo: any) => {
    const target = user_status_display[driverInfo?.managementLevel]
    return target
  }

  return (
    <Modal
      maskClosable={true}
      mask={false}
      wrapClassName="driverInfo-modal"
      width={1000}
      title={null}
      open={show}
      onCancel={handleCancel}
      transitionName="ant-zoom"
      closeIcon={<CloseCircleOutlined style={{ color: '#ffffff', fontSize: '28px' }} />}
      footer={[
        <Button key="back" onClick={handleCancel}>
          关闭
        </Button>,
        <Button key="submit" type="primary" onClick={sendTransfer}>
          发送调令
        </Button>,
        <Button key="submit" type="primary" onClick={videoSend}>
          视频上拉
        </Button>,
      ]}>
      <Spin indicator={<LoadingOutlined style={{ fontSize: 24 }} spin />} spinning={loading}>
        <div className="userInfo-content">
          <div className="userInfo-title">
            <span className="user-name">{payload?.userName}</span>
            <span className="user-code">{payload?.userCode}</span>
          </div>

          <div className="useInfo-grid">
            <div className="useInfo">
              <div className="useInfo-item">
                <span className="useInfo-item_label">状态</span>
                <span className="useInfo-item_colon">：</span>
                <span
                  className="useInfo-item_value"
                  style={{
                    color: getUserStatusDisplay(driverInfo)?.fill,
                  }}>
                  {getUserStatusDisplay(driverInfo)?.name}
                </span>
              </div>
              <div className="useInfo-item">
                <span className="useInfo-item_label">班组</span>
                <span className="useInfo-item_colon">：</span>
                <span className="useInfo-item_value">{driverInfo?.dept}</span>
              </div>
              <div className="useInfo-item">
                <span className="useInfo-item_label">车号</span>
                <span className="useInfo-item_colon">：</span>
                <span className="useInfo-item_value green">{driverInfo?.trainCode}</span>
              </div>
              <div className="useInfo-item">
                <span className="useInfo-item_label">岗位工龄</span>
                <span className="useInfo-item_colon">：</span>
                <span className="useInfo-item_value">{driverInfo?.serviceLength}</span>
              </div>
              <div className="useInfo-item">
                <span className="useInfo-item_label">车次号</span>
                <span className="useInfo-item_colon">：</span>
                <span className="useInfo-item_value green">{driverInfo?.trainNum}</span>
              </div>
              <div className="useInfo-item">
                <span className="useInfo-item_label">本月里程</span>
                <span className="useInfo-item_colon">：</span>
                <span className="useInfo-item_value">{getMileageValue(driverInfo?.mileageByMonth || 0)} km</span>
              </div>
              <div className="useInfo-item">
                <span className="useInfo-item_label">星级评定</span>
                <span className="useInfo-item_colon">：</span>
                <span className="useInfo-item_value">{star_rating_display[driverInfo?.starRating + 1]?.name}</span>
              </div>
              <div className="useInfo-item">
                <span className="useInfo-item_label">累计安全里程</span>
                <span className="useInfo-item_colon">：</span>
                <span className="useInfo-item_value">
                  {getMileageValue(driverInfo?.accumulatedSafetyMiles || 0)} km
                </span>
              </div>
              <div className="useInfo-item">
                <span className="useInfo-item_label">技能等级</span>
                <span className="useInfo-item_colon">：</span>
                <span className="useInfo-item_value">{skill_level_display[driverInfo?.skillLevel]?.name}</span>
              </div>
              <div className="useInfo-item">
                <span className="useInfo-item_label">司机分层管理</span>
                <span className="useInfo-item_colon">：</span>
                <span
                  className="useInfo-item_value"
                  style={{
                    color: getManageLevelDisplay(driverInfo)?.fill,
                  }}>
                  {getManageLevelDisplay(driverInfo)?.name}
                </span>
              </div>
              <div className="useInfo-item">
                <span className="useInfo-item_label">联系方式</span>
                <span className="useInfo-item_colon">：</span>
                <span className="useInfo-item_value">{driverInfo?.phoneNumber}</span>
              </div>

              <div className="userInfo-item">
                <span className="useInfo-item_label">满载率信息</span>
                <span className="useInfo-item_colon">：</span>
              </div>
              <div className="userInfo-item">
                <span className="useInfo-item_label">运行状态信息</span>
                <span className="useInfo-item_colon">：</span>
              </div>
              {/* <div className="userInfo-item">
                <span className="useInfo-item_label">车辆运行模式</span>
                <span className="useInfo-item_colon">：</span>
                <span className="useInfo-item_value">{payload?.mode}</span>
              </div> */}
            </div>
            <div className="usePhoto" style={{ minWidth: '350px' }}>
              <DriverRadarChart driverInfo={payload} loading={loading} show={show} />
            </div>
          </div>

          <Modal title="电子调令" width={800} open={isModalOpen} onCancel={handleCancelModal} footer={null}>
            <Form
              form={form}
              labelAlign="left"
              name="电子调令"
              labelCol={{ span: 3 }}
              wrapperCol={{ span: 19 }}
              style={{ maxWidth: 800 }}
              initialValues={{ remember: true }}
              onFinish={onFinish}
              autoComplete="off">
              {lastrecord}
              <Form.Item<FieldType>
                label="线路号"
                name="lineCode"
                rules={[{ required: true, message: '线路号不能为空!' }]}>
                <Select defaultValue={formValue.lineCode} onChange={(event) => handleFormChange(event, 'lineCode')}>
                  {lineList.map((item: any) => {
                    return (
                      <Select.Option value={item.lineCode} key={item.id}>
                        {item.lineName}
                      </Select.Option>
                    )
                  })}
                </Select>
              </Form.Item>

              <Form.Item<FieldType> label="车号" name="trainCode">
                <Select
                  allowClear
                  onChange={(event) => handleFormChange(event, 'trainCode')}
                  defaultValue={formValue.trainCode}
                  disabled={disableObj.distrainCode}>
                  {trainCodeList.map((item: any) => {
                    return (
                      <Select.Option value={item.value} key={item.value}>
                        {item.label}
                      </Select.Option>
                    )
                  })}
                </Select>
              </Form.Item>

              <Form.Item<FieldType> label="下发站台" name="platformCode">
                <Select
                  allowClear
                  onChange={(event) => handleFormChange(event, 'platformCode')}
                  defaultValue={formValue.platformCode}
                  disabled={disableObj.displatformCode}>
                  {platformList.map((item: any) => {
                    return (
                      <Select.Option value={item.platformCode} key={item.id}>
                        {item.platformName}
                      </Select.Option>
                    )
                  })}
                </Select>
              </Form.Item>
              <Form.Item<FieldType> label="场景类型" name="type">
                <Select defaultValue={formValue.type} onChange={(event) => handleFormChange(event, 'type')}>
                  {sceneList.map((item: any) => {
                    return (
                      <Select.Option value={item.id} key={item.id}>
                        {item.name}
                      </Select.Option>
                    )
                  })}
                </Select>
              </Form.Item>

              <Form.Item<FieldType> label="模板" name="name">
                <Select defaultValue={formValue.name} onChange={(event) => handleFormChange(event, 'name')}>
                  {elecOrderTemplateList.map((item: any) => {
                    return (
                      <Select.Option value={item.id} key={item.id}>
                        {item.name}
                      </Select.Option>
                    )
                  })}
                </Select>
              </Form.Item>
              <div className="template_wrap">
                {needFilds?.map((item: any, index: React.Key | null | undefined) => {
                  if (item.type == 'time') {
                    return (
                      <div className={item.class} key={index}>
                        <p>{item.label}</p>
                        <Input value={templateForm[item.value]} />
                      </div>
                    )
                  } else {
                    return (
                      <div className={item.class} key={index}>
                        <div className="label">{item.label}</div>
                        <Select
                          value={templateForm[item.value]}
                          onChange={(event) => handleTemFormChange(event, item.value)}>
                          {item.options?.map((dict: any) => {
                            return (
                              <Select.Option value={dict.value} key={dict.value}>
                                {dict.label}
                              </Select.Option>
                            )
                          })}
                        </Select>
                      </div>
                    )
                  }
                })}
              </div>
              <Form.Item<FieldType> label="调令预览" name="content">
                <TextArea value={formValue.content} rows={4} />
              </Form.Item>

              <Form.Item<FieldType> label="调令类型" name="elecType">
                <Select defaultValue={formValue.elecType}>
                  <Select.Option value="口头">口头</Select.Option>
                  <Select.Option value="书面">书面</Select.Option>
                </Select>
              </Form.Item>

              <Form.Item className="footer_btn">
                <Button onClick={handleCancelModal}>取消</Button>
                <Button type="primary" htmlType="submit">
                  发送
                </Button>
              </Form.Item>
            </Form>
          </Modal>
        </div>
      </Spin>
      {/* </BorderBox12> */}
    </Modal>
  )
}

export default observer(LineDriverInfo)
