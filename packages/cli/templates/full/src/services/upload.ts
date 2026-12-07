import { API_BASE, USE_MOCK, tokenStorage } from './http'

const readAsDataUrl = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(reader.error ?? new Error('读取文件失败'))
    reader.readAsDataURL(file)
  })

/**
 * 文件上传：Mock 模式下转成 dataURL 直接回填预览，
 * 真实接口预计返回 { url }，替换下面的 fetch 即可。
 */
export async function uploadFile(file: File): Promise<string> {
  if (USE_MOCK) {
    await new Promise(resolve => setTimeout(resolve, 320))
    if (file.size > 2 * 1024 * 1024) throw new Error('演示环境限制 2MB 以内的文件')
    return readAsDataUrl(file)
  }

  const form = new FormData()
  form.append('file', file)
  const response = await fetch(`${API_BASE}/upload`, {
    method: 'POST',
    headers: tokenStorage.get() ? { Authorization: `Bearer ${tokenStorage.get()}` } : {},
    body: form,
  })
  if (!response.ok) throw new Error(`上传失败：${response.status}`)
  const result = (await response.json()) as { url: string }
  return result.url
}