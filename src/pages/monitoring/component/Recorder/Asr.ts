/*
 * @Author             : Felix
 * @Email              : 307253927@qq.com
 * @Date               : 2024-07-10 13:34:24
 * @LastEditors: 问治瑄 wikxuan@163.com
 * @LastEditTime: 2025-03-24 11:08:20
 */
import { sha256 } from 'js-sha256'
import Eventemitter from 'eventemitter3'
import Recorder from './Recorder'
import { uuid } from '@/utils/datav'

export const AppKey = '45gn7md5n44aak7a57rdjud3b5l4xdgv75saomys'
export const Secret = 'ba24a917a38e11e49c6fb82a72e0d896'
const AsrUrl = 'ws://172.19.200.24:54393/v1/asr'

export class Asr extends Eventemitter {
  ws: WebSocket | null = null
  recorder: Recorder | null = null
  isReady: boolean = false
  userStop: boolean = false

  /** 开始录音 */
  async start() {
    if (!this.isReady) {
      this.userStop = false
      this.isReady = true
      this.initWs()
      this.initRecorder()
    }
  }
  /** 停止录音 */
  stop() {
    console.trace('speech 111')
    this.userStop = true
    if (this.ws?.readyState === 1) {
      this.ws.send(JSON.stringify({ type: 'end' }))
    }
    this._stop()
  }

  initWs() {
    // 清空上次的数据连接
    if (this.ws) {
      this.ws.onclose = null
      this.ws.onerror = null
      this.ws.onopen = null
      this.ws.onmessage = null
      this.ws.readyState === WebSocket.OPEN && this.ws.close()
      this.ws = null
    }
    this.ws = createAsrWS()
    this.ws.onmessage = (evt: MessageEvent) => {
      if (typeof evt.data === 'string') {
        try {
          const asr = JSON.parse(evt.data)
          console.log('User: ', asr.showText)
          if (asr.code === 0) {
            asr.showText && this.emit('asr', asr.showText)
            if (asr.end) {
              this.emit('asr-end', true)
              this.ws?.close()
              this._stop()
            }
          } else if (asr.code > 0) {
            console.error('ASR error', asr)
            this.ws?.close()
            this._stop()
          }
        } catch (error) {
          console.error('ASR parse error', evt.data)
        }
      } else {
        console.error('ASR parse error', evt.data)
      }
    }
    this.ws.onclose = () => {
      console.log('ws close')
      this._stop()
      this.emit('stop')
    }
    this.ws.onerror = (err: any) => {
      console.log('ws error', err)
      this.ws?.close()
      this._stop()
    }
  }
  initRecorder() {
    this.recorder = new Recorder((buffer: Uint16Array) => {
      // 收到录音数据，发送给服务器
      if (this.ws?.readyState === WebSocket.OPEN) {
        this.ws.send(buffer)
      }
    })
    this.recorder.ready().then(
      () => {
        this.recorder?.start()
        this.emit('start')
      },
      () => {
        this.ws?.close()
        this._stop()
      }
    )
  }

  _stop() {
    console.log('speech ready stop', this.isReady)

    this.isReady = false
    this.recorder?.stop()
  }
}

function createAsrWS(): WebSocket {
  const tm: number = Date.now()
  const sign = sha256(`${AppKey}${tm}${Secret}`).toUpperCase()

  let ws = new WebSocket(`${AsrUrl}?appkey=${AppKey}&time=${tm}&sign=${sign}`)
  ws.onopen = () => {
    ws.send(
      JSON.stringify({
        type: 'start',
        sha: '256',
        data: {
          lang: 'cn', // 语言 cn/en/cantonese/sichuanese
          appkey: AppKey,
          userId: 123456,
          udid: uuid(),
          punctuation: true,
          post_proc: true,
          server_vad: true,
          max_end_silence: 4000,
          acoustic_setting: 'near',
        },
      })
    )
  }

  return ws
}
