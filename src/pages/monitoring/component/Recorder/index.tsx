/**
 * @Author             : Felix
 * @Email              : 307253927@qq.com
 * @Date               : 2024-07-10 13:42:47
 * @LastEditors        : Felix
 * @LastEditTime       : 2025-01-02 14:15:29
 */
import React, { useEffect, useState, useRef } from 'react'
import { Button } from 'antd' // 假设使用 Ant Design
import { Asr } from './Asr'

// 引入图片资源
import micIcon from '@/assets/img/common/speak.png'
import micActiveIcon from '@/assets/img/common/speaking.png'
import stopIcon from '@/assets/img/common/stop.png'

interface RecorderProps {
  disabled?: boolean
  onAsr?: (text: string) => void
  onStart?: () => void
  onStop?: () => void
  onAsrEnd?: (userStop: boolean) => void
}

const Recorder: React.FC<RecorderProps> = ({ disabled = false, onAsr, onStart, onStop, onAsrEnd }) => {
  const [recording, setRecording] = useState(false)
  const asrRef = useRef<Asr>(new Asr())
  const asrTimerRef = useRef<number>(0)
  const pressTimerRef = useRef<number>(0)
  const hasPressSpaceRef = useRef<boolean>(false)
  const receiveTextRef = useRef<boolean>(true)

  // 初始化 ASR 事件监听
  useEffect(() => {
    const asr = asrRef.current

    asr.on('start', () => {
      console.log('开始录音')
      setRecording(true)
      receiveTextRef.current = true
      onStart?.()
    })

    asr.on('asr', (text: string) => {
      console.log('speech asr', text, receiveTextRef.current)
      if (receiveTextRef.current) {
        console.log('speech onAsr', text, receiveTextRef.current)
        onAsr?.(text || '')
      }
    })

    asr.on('stop', () => {
      console.log('结束录音')
      setRecording(false)
      receiveTextRef.current = false
      onStop?.()
    })

    asr.on('asr-end', (serverEnd: boolean) => {
      console.log('speech asr-end', serverEnd)
      if (serverEnd) {
        stop()
      }
      // 用户手动停止
      onAsrEnd?.(asr.userStop)
    })

    // 设置键盘事件监听
    window.addEventListener('keydown', handlePressSpace)
    window.addEventListener('keyup', handleReleaseSpace)

    // 清理函数
    return () => {
      stop()
      window.removeEventListener('keydown', handlePressSpace)
      window.removeEventListener('keyup', handleReleaseSpace)
    }
  }, [])

  // 监听 disabled 属性变化
  useEffect(() => {
    if (disabled) {
      stop()
    }
    hasPressSpaceRef.current = !!disabled
  }, [disabled])

  const start = () => {
    if (disabled) return
    if (asrRef.current.isReady) {
      return console.log('已经在录音')
    }
    clearTimeout(asrTimerRef.current)
    asrRef.current.start()
    asrTimerRef.current = window.setTimeout(() => {
      stop()
    }, 60000 * 5)
  }

  const stop = () => {
    console.log('speech end_stop', disabled, asrTimerRef.current, asrRef.current)
    if (disabled) return
    clearTimeout(asrTimerRef.current)
    asrRef.current.stop()
    setRecording(false)
  }

  const handlePressSpace = (e: KeyboardEvent) => {
    if (e.code === 'Space') {
      if (hasPressSpaceRef.current) {
        e.preventDefault()
        return
      }
      hasPressSpaceRef.current = true
      clearTimeout(pressTimerRef.current)
      pressTimerRef.current = window.setTimeout(() => {
        start()
      }, 200)
    }
  }

  const handleReleaseSpace = (e: KeyboardEvent) => {
    if (e.code === 'Space') {
      hasPressSpaceRef.current = false
      clearTimeout(pressTimerRef.current)
      stop()
    }
  }

  return (
    <span className={disabled ? 'record_wrap cursorNot' : 'record_wrap cursor'}>
      {!recording ? (
        <Button
          className="btnSty"
          type="text"
          disabled={disabled}
          onClick={start}
          icon={<img width={'40px'} height={'40px'} src={micIcon} alt="Microphone" />}
        />
      ) : (
        <span className="record_wrap" onClick={stop}>
          <div className="audio-icon">
            <div className="bar bar1"></div>
            <div className="bar bar2"></div>
            <div className="bar bar3"></div>
            <div className="bar bar4"></div>
            <div className="bar bar5"></div>
          </div>
          <img width={'40px'} height={'40px'} src={stopIcon} alt="Stop" />
        </span>
      )}
    </span>
  )
}

export default Recorder
