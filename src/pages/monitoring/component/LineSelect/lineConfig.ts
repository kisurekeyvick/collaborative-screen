import { Env } from '@/api/env'
import { Storage } from '@/utils/storage'
import { storageEnum } from '@/service/enum/storageEnum'
import Line1Pic from '@/assets/img/collaborative/SHM_Line_1_icon.svg'
import Line2Pic from '@/assets/img/collaborative/SHM_Line_2_icon.svg'
import Line3Pic from '@/assets/img/collaborative/SHM_Line_3_icon.svg'
import Line4Pic from '@/assets/img/collaborative/SHM_Line_4_icon.svg'
import Line5Pic from '@/assets/img/collaborative/SHM_Line_5_icon.svg'
import Line6Pic from '@/assets/img/collaborative/SHM_Line_6_icon.svg'
import Line7Pic from '@/assets/img/collaborative/SHM_Line_7_icon.svg'
import Line8Pic from '@/assets/img/collaborative/SHM_Line_8_icon.svg'
import Line9Pic from '@/assets/img/collaborative/SHM_Line_9_icon.svg'
import Line10Pic from '@/assets/img/collaborative/SHM_Line_10_icon.svg'
import Line11Pic from '@/assets/img/collaborative/SHM_Line_11_icon.svg'
import Line12Pic from '@/assets/img/collaborative/SHM_Line_12_icon.svg'
import Line13Pic from '@/assets/img/collaborative/SHM_Line_13_icon.svg'
import Line14Pic from '@/assets/img/collaborative/SHM_Line_14_icon.svg'
import Line15Pic from '@/assets/img/collaborative/SHM_Line_15_icon.svg'
import Line16Pic from '@/assets/img/collaborative/SHM_Line_16_icon.svg'
import Line17Pic from '@/assets/img/collaborative/SHM_Line_17_icon.svg'
import Line18Pic from '@/assets/img/collaborative/SHM_Line_18_icon.svg'
import LinePJPic from '@/assets/img/collaborative/SHM_Line_PJ_icon.svg'

export interface ILineInfo {
  imgSrc: any
  lineCode: string
  updateTime?: number
  [key: string]: any
}

/**
 * ❤❤❤❤❤❤❤❤❤❤❤❤❤❤❤❤❤❤❤❤❤❤❤❤❤❤❤❤❤❤❤❤❤❤❤❤❤❤❤❤
 * @desc 后续如果新增路线，需要在 getTotalLine 中配置路线信息，切记！！！！！！！
 * @returns
 * ❤❤❤❤❤❤❤❤❤❤❤❤❤❤❤❤❤❤❤❤❤❤❤❤❤❤❤❤❤❤❤❤❤❤❤❤❤❤❤❤
 */
export const getTotalLine = () => [
  {
    name: '1号线',
    rgbValue: '235,7,57',
    imgSrc: Line1Pic,
    value: '01',
    linkUrl: getLinkUrl('01'),
  },
  {
    name: '2号线',
    rgbValue: '134,209,35',
    imgSrc: Line2Pic,
    value: '02',
    linkUrl: getLinkUrl('02'),
  },
  {
    name: '3号线',
    rgbValue: '254,222,44',
    imgSrc: Line3Pic,
    value: '03',
    linkUrl: getLinkUrl('03'),
  },
  {
    name: '4号线',
    rgbValue: '81,35,145',
    imgSrc: Line4Pic,
    value: '04',
    linkUrl: getLinkUrl('04'),
  },
  {
    name: '5号线',
    rgbValue: '162,76,200',
    imgSrc: Line5Pic,
    value: '05',
    linkUrl: getLinkUrl('05'),
  },
  {
    name: '6号线',
    rgbValue: '227,17,158',
    imgSrc: Line6Pic,
    value: '06',
    linkUrl: getLinkUrl('06'),
  },
  {
    name: '7号线',
    rgbValue: '253,113,29',
    imgSrc: Line7Pic,
    value: '07',
    linkUrl: getLinkUrl('07'),
  },
  {
    name: '8号线',
    rgbValue: '0,160,218',
    imgSrc: Line8Pic,
    value: '08',
    linkUrl: getLinkUrl('08'),
  },
  {
    name: '9号线',
    rgbValue: '120,199,235',
    imgSrc: Line9Pic,
    value: '09',
    linkUrl: getLinkUrl('09'),
  },
  {
    name: '10号线',
    rgbValue: '193,167,226',
    imgSrc: Line10Pic,
    value: '10',
    linkUrl: getLinkUrl('10'),
  },
  {
    name: '11号线',
    rgbValue: '132,29,38',
    imgSrc: Line11Pic,
    value: '11',
    linkUrl: getLinkUrl('11'),
  },
  {
    name: '12号线',
    rgbValue: '24,99,77',
    imgSrc: Line12Pic,
    value: '12',
    linkUrl: getLinkUrl('12'),
  },
  {
    name: '13号线',
    rgbValue: '230,126,174',
    imgSrc: Line13Pic,
    value: '13',
    linkUrl: getLinkUrl('13'),
  },
  {
    name: '14号线',
    rgbValue: '127,120,0',
    imgSrc: Line14Pic,
    value: '14',
    linkUrl: getLinkUrl('14'),
  },
  {
    name: '15号线',
    rgbValue: '187,167,135',
    imgSrc: Line15Pic,
    value: '15',
    linkUrl: getLinkUrl('15'),
  },
  {
    name: '16号线',
    rgbValue: '140,193,177',
    imgSrc: Line16Pic,
    value: '16',
    linkUrl: getLinkUrl('16'),
  },
  {
    name: '17号线',
    rgbValue: '188,122,114',
    imgSrc: Line17Pic,
    value: '17',
    linkUrl: getLinkUrl('17'),
  },
  {
    name: '18号线',
    rgbValue: '214,164,97',
    imgSrc: Line18Pic,
    value: '18',
    linkUrl: getLinkUrl('18'),
  },
]

/**
 * @function
 * @desc 获取跳转链接
 * @param lineCode
 * @returns
 */
const getLinkUrl = (lineCode: string) => {
  if (process.env.NODE_ENV === 'development') {
    return ''
  }

  // TODO: 等待调整
  return ''
  //return `${window.location.origin}/datamonitor/#/monitoring`;
}

/**
 * ❤❤❤❤❤❤❤❤❤❤❤❤❤❤❤❤❤❤❤❤❤❤❤❤❤❤❤❤❤❤❤❤❤❤❤❤❤❤❤❤
 * @desc 后续如果新增路线，需要在 getLineList中配置路线信息，切记！！！！！！！
 * @returns
 * ❤❤❤❤❤❤❤❤❤❤❤❤❤❤❤❤❤❤❤❤❤❤❤❤❤❤❤❤❤❤❤❤❤❤❤❤❤❤❤❤
 */
export const getLineList: (permissionLine: string[]) => Array<{
  name: string
  imgSrc: any
  value: string
  linkUrl: string
}> = (permissionLine: string[] = []) => {
  const totalLine = getTotalLine()

  /** 如果权限没有，就暂时返回10号线 */
  if (permissionLine.length === 0) {
    return [totalLine[1]]
  }

  const finalLine = permissionLine
    .map((lineCode) => {
      return totalLine.find((i) => i.value === lineCode)
    })
    .filter((i) => i) as Array<{
    name: string
    imgSrc: any
    value: string
    linkUrl: string
  }>

  return finalLine
}

/**
 * @function
 * @desc 存储选择的路线
 */
export const storeSelectedLine = (lineCode: string) => {
  Storage.set(storageEnum.CURRENTLINECODE, lineCode)
}

/**
 * @function
 * @desc 获取权限内的路线列表
 */
export const getPermissionLineList = () => {
  const permissionLineList = Storage.get(storageEnum.PERMISSIONLINELIST)
  return getLineList(permissionLineList || [])
}

/**
 * @function
 * @desc 初始化界面，默认从storage中获取上一次选择的路线信息
 * @returns
 */
export const getDefaultLineInfo = (permissionLine: string[] = []) => {
  const lineCode = Storage.get(storageEnum.CURRENTLINECODE)
  const lineList = getPermissionLineList()
  if (lineCode) {
    /** 如果存在缓存，即客户端本地缓存了选择的路线 */
    console.log(lineCode, 'lineList')

    const { imgSrc, value } = lineList.find((item) => item.value === lineCode)!
    // console.log(imgSrc, 'imgSrc')

    return {
      imgSrc,
      lineCode: value,
      updateTime: 0,
    }
  }

  const { user } = Storage.get(storageEnum.USERINFO) || {
    user: { lastLoginLineCode: '' },
  }
  const { lastLoginLineCode } = user
  const defaultLineInfo = {
    imgSrc: Line10Pic,
    lineCode: Env.defaultLineCode,
    updateTime: 0,
  }

  if (lastLoginLineCode === 'all') {
    /** 如果是all， 则默认返回5号线 */
    return defaultLineInfo
  } else if (lastLoginLineCode === '') {
    /** 直接返回默认的路线 */
    return defaultLineInfo
  } else {
    /** 如果上一次存在选择的路线 */
    const target = lineList.find((item) => item.value === lastLoginLineCode)
    if (target) {
      const { imgSrc, value } = target
      return {
        imgSrc,
        lineCode: value,
        updateTime: 0,
      }
    } else {
      return defaultLineInfo
    }
  }
}

/**
 * @function
 * @desc 获取上一次选择的路线code
 */
export const getLastSelectedLineCode = () => {
  const lineCode = Storage.get(storageEnum.CURRENTLINECODE)
  return lineCode || Env.defaultLineCode
}
