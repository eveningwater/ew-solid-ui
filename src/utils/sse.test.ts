import { describe, expect, it } from 'vitest'
import {
  ServerSentEventDecoder,
  readServerSentEvents,
  type ServerSentEvent,
} from './sse'

const encode = (text: string) => new TextEncoder().encode(text)

const toStream = (...chunks: Array<string | Uint8Array>) =>
  new ReadableStream<Uint8Array>({
    start(controller) {
      for (const chunk of chunks) {
        controller.enqueue(typeof chunk === 'string' ? encode(chunk) : chunk)
      }
      controller.close()
    },
  })

const collect = async (stream: ReadableStream<Uint8Array>, signal?: AbortSignal) => {
  const events: ServerSentEvent[] = []
  for await (const event of readServerSentEvents(stream, signal)) events.push(event)
  return events
}

describe('ServerSentEventDecoder', () => {
  it('按空行派发事件，缺省 event 为 message', () => {
    const decoder = new ServerSentEventDecoder()
    expect(decoder.push('event: delta\ndata: hello\n\ndata: world\n\n')).toEqual([
      { event: 'delta', data: 'hello', lastEventId: '' },
      { event: 'message', data: 'world', lastEventId: '' },
    ])
  })

  it('忽略注释行，多行 data 以换行连接，id 持续生效', () => {
    const decoder = new ServerSentEventDecoder()
    expect(decoder.push(': keep-alive\nretry: 3000\ndata: 第一行\n')).toEqual([])
    expect(decoder.push('data: 第二行\nid: 7\n\n')).toEqual([
      { event: 'message', data: '第一行\n第二行', lastEventId: '7' },
    ])
    expect(decoder.push('data: again\n\n')).toEqual([
      { event: 'message', data: 'again', lastEventId: '7' },
    ])
  })

  it('CRLF 被分片时等下一段再切行', () => {
    const decoder = new ServerSentEventDecoder()
    expect(decoder.push('data: a\r')).toEqual([])
    expect(decoder.push('\ndata: b\r\n\r\n')).toEqual([
      { event: 'message', data: 'a\nb', lastEventId: '' },
    ])
  })

  it('end 只补发以 CR 结尾的完整空行，未以空行结尾的事件按规范丢弃', () => {
    const completed = new ServerSentEventDecoder()
    completed.push('data: tail\r\r')
    expect(completed.end()).toEqual([{ event: 'message', data: 'tail', lastEventId: '' }])

    const unfinished = new ServerSentEventDecoder()
    unfinished.push('data: lost\n')
    expect(unfinished.end()).toEqual([])
  })
})

describe('readServerSentEvents', () => {
  it('跨分片解析，多字节字符被拆开也不乱码', async () => {
    const bytes = encode('data: 你好\n\n')
    const events = await collect(toStream(bytes.slice(0, 8), bytes.slice(8), 'data: 再见\n\n'))
    expect(events).toEqual([
      { event: 'message', data: '你好', lastEventId: '' },
      { event: 'message', data: '再见', lastEventId: '' },
    ])
  })

  it('中止后取消读取以释放连接', async () => {
    let cancelled = false
    const stream = new ReadableStream<Uint8Array>({
      start(inner) {
        inner.enqueue(encode('data: 1\n\n'))
      },
      cancel() {
        cancelled = true
      },
    })
    const abort = new AbortController()
    const events: ServerSentEvent[] = []
    for await (const event of readServerSentEvents(stream, abort.signal)) {
      events.push(event)
      abort.abort()
    }
    expect(events).toHaveLength(1)
    expect(cancelled).toBe(true)
  })
})