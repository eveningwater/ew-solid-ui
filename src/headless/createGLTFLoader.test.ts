import { describe, expect, it, vi } from 'vitest'
import { createGLTFLoader } from './createGLTFLoader'

class FakeLoader {
  load = vi.fn()
  dispose = vi.fn()
  setDRACOLoader = vi.fn()
  setKTX2Loader = vi.fn()
  setMeshoptDecoder = vi.fn()

  constructor(public manager?: unknown) {}
}

class FakeDraco {
  setDecoderPath = vi.fn()
  dispose = vi.fn()
}

class FakeKTX2 {
  setTranscoderPath = vi.fn()
  detectSupport = vi.fn()
  dispose = vi.fn()
}

describe('createGLTFLoader', () => {
  it('把 load 转发给底层 loader 并保留 manager', async () => {
    const loader = new FakeLoader()
    const manager = {}
    const handle = await createGLTFLoader({
      manager,
      loaders: {
        GLTFLoader: class extends FakeLoader {
          constructor(received?: unknown) {
            super(received)
            expect(received).toBe(manager)
            return loader
          }
        },
      },
    })

    const onLoad = vi.fn()
    handle.load('/scene.glb', onLoad)

    expect(handle.loader).toBe(loader)
    expect(loader.load).toHaveBeenCalledWith('/scene.glb', onLoad, undefined, undefined)
  })

  it('按需接入 Draco、KTX2 与 meshopt', async () => {
    const loader = new FakeLoader()
    const meshopt = { decode: vi.fn() }
    const renderer = {}

    await createGLTFLoader({
      draco: '/draco/',
      ktx2: '/ktx2/',
      meshopt,
      renderer,
      loaders: {
        GLTFLoader: class extends FakeLoader {
          constructor() {
            super()
            return loader
          }
        },
        DRACOLoader: FakeDraco,
        KTX2Loader: FakeKTX2,
      },
    })

    const draco = loader.setDRACOLoader.mock.calls[0]![0] as FakeDraco
    const ktx2 = loader.setKTX2Loader.mock.calls[0]![0] as FakeKTX2
    expect(draco.setDecoderPath).toHaveBeenCalledWith('/draco/')
    expect(ktx2.setTranscoderPath).toHaveBeenCalledWith('/ktx2/')
    expect(ktx2.detectSupport).toHaveBeenCalledWith(renderer)
    expect(loader.setMeshoptDecoder).toHaveBeenCalledWith(meshopt)
  })

  it('dispose 幂等，解绑后禁止继续 load', async () => {
    const loader = new FakeLoader()
    const handle = await createGLTFLoader({
      draco: '/draco/',
      ktx2: '/ktx2/',
      loaders: {
        GLTFLoader: class extends FakeLoader {
          constructor() {
            super()
            return loader
          }
        },
        DRACOLoader: FakeDraco,
        KTX2Loader: FakeKTX2,
      },
    })
    const draco = handle.decoders.draco as unknown as FakeDraco
    const ktx2 = handle.decoders.ktx2 as unknown as FakeKTX2

    handle.dispose()
    handle.dispose()

    expect(draco.dispose).toHaveBeenCalledTimes(1)
    expect(ktx2.dispose).toHaveBeenCalledTimes(1)
    expect(loader.dispose).toHaveBeenCalledTimes(1)
    expect(() => handle.load('/scene.glb', vi.fn())).toThrow('has been disposed')
  })

  it('缺少对应解码器时给出明确错误', async () => {
    await expect(
      createGLTFLoader({
        draco: '/draco/',
        loaders: {
          GLTFLoader: FakeLoader,
        },
      }),
    ).rejects.toThrow('DRACOLoader is unavailable')
  })
})