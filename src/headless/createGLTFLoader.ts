/**
 * 与 three 的 GLTFLoader 对齐的最小结构类型，避免把 three 变成类型依赖。
 * Minimal structural types matching three's GLTFLoader so three never becomes a type dependency.
 */

export interface GLTFResultLike {
  scene: unknown
  scenes?: unknown[]
  animations?: unknown[]
  [key: string]: unknown
}

export interface GLTFLoaderLike<Result = GLTFResultLike> {
  load(
    url: string,
    onLoad: (result: Result) => void,
    onProgress?: (event: { loaded: number; total: number }) => void,
    onError?: (error: unknown) => void,
  ): void
  setDRACOLoader?(loader: unknown): void
  setKTX2Loader?(loader: unknown): void
  setMeshoptDecoder?(decoder: unknown): void
  dispose?(): void
}

export interface DRACOLoaderLike {
  setDecoderPath(path: string): void
  dispose?(): void
}

export interface KTX2LoaderLike {
  setTranscoderPath(path: string): void
  detectSupport?(renderer: unknown): void
  dispose?(): void
}

export type LoaderConstructor<T> = new (manager?: unknown) => T

export interface GLTFLoaderClasses {
  GLTFLoader: LoaderConstructor<GLTFLoaderLike>
  DRACOLoader?: LoaderConstructor<DRACOLoaderLike>
  KTX2Loader?: LoaderConstructor<KTX2LoaderLike>
}

export interface GLTFLoaderOptions {
  /** Draco decoder 资源目录，传入即启用 / Directory of Draco decoder assets; enables Draco when set */
  draco?: string
  /** KTX2 transcoder 资源目录，传入即启用 / Directory of KTX2 transcoder assets; enables KTX2 when set */
  ktx2?: string
  /** meshopt 解码器实例，传入即启用 / Meshopt decoder instance; enables meshopt when set */
  meshopt?: unknown
  /** KTX2 的 detectSupport 需要渲染器 / Renderer required by KTX2 detectSupport */
  renderer?: unknown
  /** three 的 LoadingManager 实例 / A three LoadingManager instance */
  manager?: unknown
  /** 自定义 loader 类，默认动态 import three / Custom loader classes; defaults to dynamically importing three */
  loaders?: GLTFLoaderClasses
}

export interface GLTFLoaderHandle<Result = GLTFResultLike> {
  /** 底层 loader，可继续设置 crossOrigin 等 / Underlying loader for advanced options such as crossOrigin */
  loader: GLTFLoaderLike<Result>
  /** 已启用的解码器 / Enabled decoders */
  decoders: { draco?: DRACOLoaderLike; ktx2?: KTX2LoaderLike }
  /** 与 GLTFLoader.load 同签名 / Same signature as GLTFLoader.load */
  load: GLTFLoaderLike<Result>['load']
  /** 释放 Draco / KTX2 与 loader 自身，可重复调用 / Dispose Draco, KTX2 and the loader; idempotent */
  dispose(): void
}

const dynamicImport = (specifier: string): Promise<any> =>
  import(/* @vite-ignore */ specifier)

const importFailure = (error: unknown) =>
  new Error(
    `[ew-solid-ui] createGLTFLoader requires three. Install it with "pnpm add three". ${
      error instanceof Error ? error.message : String(error)
    }`,
  )

async function resolveClasses(options: GLTFLoaderOptions): Promise<GLTFLoaderClasses> {
  if (options.loaders) return options.loaders
  try {
    const module = await dynamicImport('three/examples/jsm/loaders/GLTFLoader.js')
    return { GLTFLoader: module.GLTFLoader }
  } catch (error) {
    throw importFailure(error)
  }
}

/**
 * 按需创建 GLTFLoader：three 只在调用时动态 import，作为可选 peer，不进入主包依赖。
 * 传入 draco / ktx2 目录或 meshopt 解码器即可启用对应压缩，dispose 统一释放解码器。
 * Create a GLTFLoader on demand: three is dynamically imported here and stays an optional peer.
 * Passing draco / ktx2 directories or a meshopt decoder enables those compressions; dispose releases them.
 */
export async function createGLTFLoader(
  options: GLTFLoaderOptions = {},
): Promise<GLTFLoaderHandle> {
  const classes = await resolveClasses(options)

  let dracoClass = classes.DRACOLoader
  if (options.draco && !dracoClass && !options.loaders) {
    try {
      dracoClass = (await dynamicImport('three/examples/jsm/loaders/DRACOLoader.js'))
        .DRACOLoader
    } catch (error) {
      throw importFailure(error)
    }
  }

  let ktx2Class = classes.KTX2Loader
  if (options.ktx2 && !ktx2Class && !options.loaders) {
    try {
      ktx2Class = (await dynamicImport('three/examples/jsm/loaders/KTX2Loader.js'))
        .KTX2Loader
    } catch (error) {
      throw importFailure(error)
    }
  }

  const loader = new classes.GLTFLoader(options.manager)
  const decoders: GLTFLoaderHandle['decoders'] = {}

  if (options.draco) {
    if (!dracoClass || typeof loader.setDRACOLoader !== 'function') {
      throw new Error('[ew-solid-ui] draco is enabled but DRACOLoader is unavailable.')
    }
    const draco = new dracoClass(options.manager)
    draco.setDecoderPath(options.draco)
    loader.setDRACOLoader(draco)
    decoders.draco = draco
  }

  if (options.ktx2) {
    if (!ktx2Class || typeof loader.setKTX2Loader !== 'function') {
      throw new Error('[ew-solid-ui] ktx2 is enabled but KTX2Loader is unavailable.')
    }
    const ktx2 = new ktx2Class(options.manager)
    ktx2.setTranscoderPath(options.ktx2)
    if (options.renderer) ktx2.detectSupport?.(options.renderer)
    loader.setKTX2Loader(ktx2)
    decoders.ktx2 = ktx2
  }

  if (options.meshopt) {
    if (typeof loader.setMeshoptDecoder !== 'function') {
      throw new Error('[ew-solid-ui] meshopt is enabled but setMeshoptDecoder is unavailable.')
    }
    loader.setMeshoptDecoder(options.meshopt)
  }

  let disposed = false
  const dispose = () => {
    if (disposed) return
    disposed = true
    decoders.draco?.dispose?.()
    decoders.ktx2?.dispose?.()
    loader.dispose?.()
  }

  return {
    loader,
    decoders,
    load: (url, onLoad, onProgress, onError) => {
      if (disposed) {
        throw new Error('[ew-solid-ui] GLTF loader has been disposed.')
      }
      loader.load(url, onLoad, onProgress, onError)
    },
    dispose,
  }
}