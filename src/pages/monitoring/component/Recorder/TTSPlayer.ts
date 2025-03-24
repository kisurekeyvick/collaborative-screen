/*
 * @Author             : Felix
 * @Email              : 307253927@qq.com
 * @Date               : 2025-03-21
 * @LastEditors: 问治瑄 wikxuan@163.com
 */
import { sha256 } from 'js-sha256'
import EventEmitter from 'eventemitter3'
import { useState, useRef, useEffect, useCallback } from 'react'
import PCMPlayer from 'pcm-player'

type Options = { ttsServer: string; appkey: string; secret: string }

let defaultPlayer: Player | null = null
// 全局状态存储（替代Vue的reactive state）
let isPlayingGlobal = false
let listeners: Array<(isPlaying: boolean) => void> = []

// 更新状态并通知所有监听器
function updatePlayingState(newState: boolean) {
  isPlayingGlobal = newState
  listeners.forEach((listener) => listener(isPlayingGlobal))
}

export function useDefaultPlayer() {
  const [isPlaying, setIsPlaying] = useState(false)

  // 注册监听器，以便在全局状态变化时更新本地状态
  useEffect(() => {
    const listener = (newState: boolean) => {
      setIsPlaying(newState)
    }

    listeners.push(listener)

    // 初始化播放器（只在第一次调用时）
    if (!defaultPlayer) {
      defaultPlayer = new Player({
        // 生产测试地址
        ttsServer: 'ws://172.19.200.24:54394/v1/tts',
        appkey: '45gn7md5n44aak7a57rdjud3b5l4xdgv75saomys',
        secret: 'ba24a917a38e11e49c6fb82a72e0d896',
      })

      defaultPlayer.on('start', () => {
        updatePlayingState(true)
      })

      defaultPlayer.on('end', () => {
        updatePlayingState(false)
      })
    }

    // 清理函数
    return () => {
      const index = listeners.indexOf(listener)
      if (index !== -1) {
        listeners.splice(index, 1)
      }
    }
  }, [])

  // 包装播放和停止函数为稳定的回调
  const playTTS = useCallback((text: string, voice: string) => {
    defaultPlayer?.play(text, voice)
  }, [])

  const stopTTS = useCallback(() => {
    defaultPlayer?.stop()
  }, [])

  return {
    isPlaying,
    playTTS,
    stopTTS,
  }
}

/**
 * @description: tts语音合成
 * @param { Object: {ttsServer: string, appkey: string, secret: string} } 配置参数
 */
export default class Player extends EventEmitter {
  ws: WebSocket | null = null
  retry: number = 3
  isPlaying: boolean = false
  ttsServerEnd: boolean = false
  textCache: string[] = []
  sampleRate: number = 16000
  frameSize: number = this.sampleRate * 16 * 0.03125
  _player: PCMPlayer | null = null
  vcn = 'chengcheng-neutral-plus'
  option!: Options

  constructor(option: Options) {
    super()
    if (!option.ttsServer) {
      console.error('tts server url不能为空')
      return
    } else if (!option.appkey || !option.secret) {
      console.error('appkey 、secret不能为空')
      return
    }
    this.option = option
  }

  /**
   * 创建_player实例
   */
  _init_player() {
    if (this._player) {
      this._player?.destroy()
      this._player = null
    }
    // @ts-ignore
    this._player = new PCMPlayer({
      inputCodec: 'Int16',
      channels: 1,
      sampleRate: 16000,
      flushTime: 1000,
      // @ts-ignore
      onended: () => {
        // 解决 end事件多次触发问题
        if (
          !this._player ||
          Math.round(this._player?.audioCtx.currentTime * 10) >=
            // @ts-ignore
            Math.round(this._player?.startTime * 10)
        ) {
          this.isPlaying = false
          this.emit('end')
        }
      },
    })
  }

  //连接tts
  _connectTTS() {
    this._init_player()
    const tm = Date.now()
    this.ws = new WebSocket(
      `${this.option.ttsServer}?appkey=${this.option.appkey}&time=${tm}&sign=${sha256(
        `${this.option.appkey}${tm}${this.option.secret}`
      ).toUpperCase()}`
    )
    this.ws.binaryType = 'arraybuffer'
    this.ws.addEventListener('open', () => {
      this.retry = 3
      this.ttsServerEnd = true
      this.play()
    })

    this.ws.addEventListener('message', (res) => {
      let { data } = res
      this.ttsServerEnd = false
      if (typeof data === 'string') {
        try {
          const ret = JSON.parse(data)
          if (ret.end) {
            this.ttsServerEnd = true
            this.play()
          }
        } catch (e) {
          console.error(e)
        }
      } else if (data instanceof ArrayBuffer) {
        if (data.byteLength < this.frameSize * 2) {
          const buf = new ArrayBuffer(this.frameSize * 2)
          const bufView = new Uint8Array(buf)
          bufView.set(new Uint8Array(data))
          data = buf
        }
        this._player?.feed(data)
        if (!this.isPlaying) {
          this.isPlaying = true
          this.emit('start')
        }
      }
    })
    this.ws.addEventListener('error', (e) => {
      console.error('ws error', e)
      //重连
      if (this.retry > 0) {
        console.error('ws try reconnect.')
        this.retry = this.retry - 1
        this._connectTTS()
      }
    })
  }

  /**
   * 播放文本，支持多次调用
   * 如果上一个文本正在转换，则会缓存文本，等转换结束后再上传服务器
   *
   * @param {string} [text] 需要转换的文本， 不能为空或纯标点符号
   * @returns
   */
  play(text?: string, vcn?: string) {
    text && this.textCache.push(text)
    if (vcn) {
      this.vcn = vcn
    }

    if (!this.ws || this.ws.readyState === WebSocket.CLOSED || this.ws.readyState === WebSocket.CLOSING) {
      this._connectTTS()
      return
    }

    if (this.ttsServerEnd && this.textCache.length && this.ws.readyState === WebSocket.OPEN) {
      let text = this.textCache.shift()
      console.log('play tts:', this.vcn, text)
      this.ws.send(
        JSON.stringify({
          format: 'pcm',
          sample: this.sampleRate,
          text,
          reuse_conn: true,
          vcn: this.vcn,
          volume: 100,
        })
      )
    }
  }

  /**
   * 停止播放
   */
  stop() {
    this.isPlaying = false
    this.ttsServerEnd = false
    this.textCache = []

    if (this.ws) {
      this.ws.close()
      this.ws = null
    }
    if (this._player) {
      this._player?.destroy()
      this._player = null
    }
    this.emit('end')
  }
}
