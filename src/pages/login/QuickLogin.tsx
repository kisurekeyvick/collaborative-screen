/*
 * @Author: 问治瑄 wikxuan@163.com
 * @Date: 2025-02-05 11:08:38
 * @LastEditors: 问治瑄 wikxuan@163.com
 * @LastEditTime: 2025-06-09 15:07:12
 * @FilePath: /collaborative-screen/src/pages/login/QuickLogin.tsx
 * @Description:
 *
 * Copyright (c) 2025 by ${git_name_email}, All Rights Reserved.
 */
import { FC, useEffect, useRef, useState } from 'react'
import { loadUserInfo, loadUserLinePermission } from '@/pages/login/config'
import appStore from '@/store/appStore'
import lineStore from '@/store/lineStore'
import { getHashQuery } from '@/utils/common'
import { useNavigate, useLocation } from 'react-router-dom'
import './QuickLogin.scss'

const QuickLogin: FC = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const redirectRef = useRef<string>('')

  /**
   * @function
   * @desc 快速登录
   * @returns
   */
  const handleQuickLogin = () => {
    Promise.all([loadUserLinePermission(), loadUserInfo()])
      .then(() => {
        if (redirectRef.current) {
          navigate(`/${redirectRef.current}`, { replace: true })
        } else {
          navigate(`/monitoring`, { replace: true })
        }
      })
      .catch((err) => {
        console.log(err)

        navigate(`/login`, { replace: true })
      })
  }

  useEffect(() => {
    const oldUrlToken = getHashQuery('datamonitorToken')
    const newUrlToken = getHashQuery('token')
    const urlToken = newUrlToken || oldUrlToken
    const lineCode = getHashQuery('lineCode')
    const redirect = getHashQuery('redirect')
    const displayToken = getHashQuery('displayToken')
    // console.log(oldUrlToken, 'oldUrlToken')
    // console.log(newUrlToken, 'newUrlToken')
    // console.log(lineCode, 'lineCode')
    // console.log(displayToken, 'displayToken')
    urlToken && appStore.setToken(urlToken, true)
    displayToken && appStore.setDisplayToken(displayToken)
    if (lineCode) {
      appStore.updateAppLineCode(lineCode)
      lineStore.updateAppLineCode(lineCode)
    }

    redirectRef.current = redirect || ''
    handleQuickLogin()
  }, [])

  return (
    <div className="quickloginBox">
      <div className="quickloginBox-content">
        {/* <Spin spinning={loading} size={'large'} /> */}
        <div className="quickloginBox-tip" id="quickloginBox-tip">
          加载中，请稍后
        </div>
      </div>
    </div>
  )
}

export default QuickLogin
