import { Bubble, Sender, useXAgent, useXChat, XRequest, XStream } from '@ant-design/x'
import { GetProp, Modal, Space, Spin } from 'antd'
import { FC, useEffect, useState } from 'react'
import userImage from '@/assets/img/common/image.png'
import aiImage from '@/assets/img/common/default-user.png'
import stLogo from '@/assets/img/common/stLogo-simple.png'
import { sulinkSignature } from './js_signature'
import { uuid } from '@/utils/datav'
import React from 'react'
import MarkdownIt from 'markdown-it'

const md = new MarkdownIt()

const modalStyles = {
  content: {
    height: '80vh',
    width: '70vw',
    background: '#1c2d44b4',
  },
}

interface AIChatModalProps {
  open: boolean
  onCancel: () => void
}

const AIChatModal: FC<AIChatModalProps> = ({ open, onCancel }) => {
  const [content, setContent] = useState('')
  const [agent] = useXAgent<{ [x: string]: any }>({
    request: async ({ message }, { onUpdate, onSuccess }) => {
      onUpdate({ content: '', loading: true })
      let body = {
        aiAgentId: 628,
        question: { text: message },
        queryType: 1,
        requestId: uuid(),
        requestUuid: uuid(),
      }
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

        let allChunks: { [x: string]: any }[] = []
        for await (const chunk of XStream({
          readableStream: res.body,
        })) {
          let answer = JSON.parse(chunk.data)
          allChunks.push(answer)

          let isThinkOver = allChunks.some((item) => item.subEnd)

          if (isThinkOver) {
            if (answer.isEnd) {
              onSuccess({ content: allChunks.map((item) => item.content).join(''), loading: false })
            } else {
              onUpdate({ content: allChunks.map((item) => item.content).join(''), loading: !isThinkOver })
            }
          }
        }
      } catch (error) {
        console.log(error)
      }
    },
  })
  const { onRequest, messages, setMessages } = useXChat({
    agent,
  })
  // messages 遍历处理为items即可

  let items = messages.map(({ id, message, status }) => ({
    key: id,
    loading: status === 'local' ? false : message.loading,
    role: status === 'local' ? 'user' : 'ai',
    content: status === 'local' ? message : <div dangerouslySetInnerHTML={{ __html: md.render(message.content) }} />,
  }))
  console.log(messages, 'messages')
  console.log(items, 'items')
  useEffect(() => {
    if (!open) {
      items = []
      setMessages([])
    }
  }, [open])
  const roles: GetProp<typeof Bubble.List, 'roles'> = {
    ai: {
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
    },
    user: {
      placement: 'end',
      avatar: {
        icon: <img src={aiImage} alt="avatar" />,
        style: { background: '#fde3cf', color: '#a8a8a86f', width: '50px', height: '50px' },
      },
    },
  }
  // "上海地铁申魔方大模型"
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
            loading={agent.isRequesting()}
            value={content}
            onChange={setContent}
            onSubmit={(nextContent) => {
              onRequest(nextContent)
              setContent('')
            }}
          />
        </div>
      </div>
    </Modal>
  )
}

export default AIChatModal
