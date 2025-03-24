import { Bubble, Sender, useXAgent, useXChat, XRequest, XStream } from '@ant-design/x'
import { Button, Flex, GetProp, Modal, Space, Spin } from 'antd'
import { FC, useEffect, useState } from 'react'
import userImage from '@/assets/img/common/image.png'
import aiImage from '@/assets/img/common/default-user.png'
import stLogo from '@/assets/img/common/stLogo-simple.png'
import { sulinkSignature } from './js_signature'
import { uuid } from '@/utils/datav'
import React from 'react'
import MarkdownIt from 'markdown-it'
import Recorder from '../Recorder'
import { ArrowUpOutlined, OpenAIOutlined, SoundOutlined } from '@ant-design/icons'
import { useDefaultPlayer } from '../Recorder/TTSPlayer'
import './index.scss'

const md = new MarkdownIt()

const modalStyles = {
  content: {
    height: '80vh',
    background: '#1c2d44b4',
  },
}

interface AIChatModalProps {
  open: boolean
  onCancel: () => void
}

const AIChatModal: FC<AIChatModalProps> = ({ open, onCancel }) => {
  const player = useDefaultPlayer()
  const [playerId, setPlayerId] = useState('')
  const [content, setContent] = useState('')
  const [items, setItems] = useState<any[]>([])

  const [agent] = useXAgent<{ [x: string]: any }>({
    request: async ({ message }, { onUpdate, onSuccess }) => {
      let body = {
        aiAgentId: 628,
        question: { text: message },
        queryType: 1,
        requestId: uuid(),
        requestUuid: uuid(),
      }
      onUpdate({ content: '', loading: true })
      try {
        let res = await fetch('/API/sy-agent/s/ai-agent/v1/chat/agent-answer', {
          method: 'POST',
          body: JSON.stringify(body),
          headers: {
            'content-type': 'application/json;charset=UTF-8',
            terrace: 'sy-tenant-system',
            tenantCode: 889260,
            ...sulinkSignature(body, '11b22f626d2b4e0ab4476cb1296fc5ed', '6d1e93f5a0f9426ca55b5b47919a3dd2'),
          },
        })

        let id = uuid()

        let allChunks: { [x: string]: any }[] = []
        for await (const chunk of XStream({
          readableStream: res.body,
        })) {
          let answer = JSON.parse(chunk.data)
          allChunks.push(answer)
          console.log(chunk, 'chunk')

          let isThinkOver = allChunks.some((item) => item.subEnd)
          let currentContent = allChunks.map((item) => item.content).join('')

          if (isThinkOver) {
            if (answer.isEnd) {
              //   player.playTTS(currentContent)
              setPlayerId(id)
              onSuccess({ id, content: currentContent, loading: false })
            } else {
              onUpdate({ id, content: currentContent, loading: !isThinkOver })
            }
          }
        }
      } catch (error) {
        console.log(error)
      }
    },
  })

  const [asrStr, setAsrStr] = useState('')
  const [asrEnd, setAsrEnd] = useState(true)
  const { onRequest, messages, setMessages } = useXChat({
    agent,
  })

  useEffect(() => {
    console.log('messagesmessagesmessages', messages)
    setItems(
      messages.map(({ id, message, status }) => ({
        key: message.id || id,
        loading: status === 'local' ? false : message.loading,
        role: status === 'local' ? 'user' : 'ai',
        content: status === 'local' ? message : message.content,
      }))
    )
  }, [messages])

  console.log(items, 'items')

  useEffect(() => {
    if (!open) {
      setItems([])
      setMessages([])
    }
  }, [open])

  //   useEffect(() => {
  //     if (!player.isPlaying) setPlayerId('')
  //   }, [player.isPlaying])

  const roles = (props) => {
    console.log(props)
    if (props.role === 'user')
      return {
        placement: 'end',
        avatar: {
          icon: <img src={aiImage} alt="avatar" />,
          style: { background: '#fde3cf', color: '#a8a8a86f', width: '50px', height: '50px' },
        },
      }

    if (props.role === 'ai')
      return {
        placement: 'start',
        avatar: {
          icon: <img src={stLogo} alt="avatar" />,
          style: { width: '50px', height: '50px' },
        },
        typing: { step: 5, interval: 20 },
        style: {
          maxWidth: 600,
          marginInlineEnd: 44,
        },
        styles: {
          footer: {
            width: '100%',
          },
        },

        loadingRender: () => (
          <Space>
            <Spin size="small" />
            思考中...
          </Space>
        ),
        messageRender: (content) => <div dangerouslySetInnerHTML={{ __html: md.render(content) }} />,
        // footer: (
        //   <Flex>
        //     {console.log(playerId, props.key)}
        //     {playerId === props.key ? (
        //       <div
        //         className="audio-icon"
        //         onClick={() => {
        //           player.stopTTS()
        //           setPlayerId('')
        //         }}>
        //         <div className="bar bar1"></div>
        //         <div className="bar bar2"></div>
        //         <div className="bar bar3"></div>
        //         <div className="bar bar4"></div>
        //         <div className="bar bar5"></div>
        //       </div>
        //     ) : (
        //       <Button
        //         size="small"
        //         type="text"
        //         icon={<SoundOutlined style={{ color: '#fff' }} />}
        //         onClick={() => {
        //           setPlayerId(props.key)
        //           player.playTTS(props.content)
        //         }}
        //       />
        //     )}
        //   </Flex>
        // ),
      }
  }

  const onAsr = (text: string) => {
    console.log('speech text', text)
    setAsrStr(text)
  }
  const onStart = () => {
    // player.stopTTS()
    setAsrEnd(false)
    console.log('speech start')
  }
  const onStop = () => {
    console.log('speech stop')
  }
  const onAsrEnd = (value: boolean) => {
    setAsrEnd(value)
  }

  useEffect(() => {
    if (asrStr && asrEnd) {
      console.log('speech effect', asrStr, asrEnd)
      onRequest(asrStr)
      setAsrStr('')
    }
  }, [asrStr, asrEnd])

  return (
    <Modal
      mask={false}
      title={
        <div className="title_wrap">
          <img src={userImage} alt="avatar" width={'50px'} height={'50px'} />
          <div>上海地铁申魔方大模型</div>
        </div>
      }
      open={open}
      onCancel={onCancel}
      footer={null}
      styles={modalStyles}
      maskClosable={false}
      className="modal_wrap">
      <div style={{ padding: 20 }}>
        <div className="bubble_wrap">
          <Bubble.List roles={roles} items={items.length > 0 ? items : [{ content: '', variant: 'borderless' }]} />
        </div>
        <div className="sender_footer">
          <Sender
            disabled={!asrEnd}
            loading={agent.isRequesting()}
            value={content}
            onChange={setContent}
            onSubmit={(nextContent) => {
              onRequest(nextContent)
              setContent('')
            }}
            allowSpeech
            //           ={{
            //   onRecordingChange: (boolean) => {
            //     onRequest(content)
            //   },
            // }}
            actions={(_, info) => {
              const { SendButton, LoadingButton } = info.components
              return (
                <div className="btn_wrap">
                  <Recorder onAsr={onAsr} onStart={onStart} onStop={onStop} onAsrEnd={onAsrEnd} />
                  {agent.isRequesting() ? (
                    <LoadingButton disabled />
                  ) : (
                    <SendButton type="primary" icon={<ArrowUpOutlined />} disabled={false} />
                  )}
                </div>
              )
            }}
          />
        </div>
      </div>
    </Modal>
  )
}

export default AIChatModal
