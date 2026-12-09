import type { Accessor } from 'solid-js'
import {
  useStorage as useSolidStorage,
  type IStorageManager,
  type SolidStoreOptions,
  type StorageUpdater,
} from '@ew-color-picker/utils/solid'

export interface UseStorageOptions<T> extends SolidStoreOptions<T> {}

export interface UseStorageReturn<T> {
  /** 当前值（Solid 访问器，读取即建立依赖） */
  value: Accessor<T>
  /** 写入新值，或传函数基于旧值计算 */
  setValue: (value: StorageUpdater<T>) => void
  /** 删除当前 key，值回落初始值 */
  remove: () => void
  /** 清空本库管理的所有 key */
  clear: () => void
  /** 底层存储管理器，可用于手动订阅或读取快照 */
  manager: IStorageManager<T>
}

/**
 * 把 @ew-color-picker/utils/solid 的 Solid 适配器包装成对象形式。
 * 适配器返回的元组首项实际是信号访问器，但类型标注为 T，
 * 这里修正为 Accessor<T>，其余能力原样透传。
 */
export function useStorage<T>(
  key: string,
  initialValue: T | (() => T),
  options: UseStorageOptions<T> = {},
): UseStorageReturn<T> {
  const [value, setValue, actions] = useSolidStorage<T>(key, initialValue, options)

  return {
    value: value as unknown as Accessor<T>,
    setValue,
    remove: actions.remove,
    clear: actions.clear,
    manager: actions.manager,
  }
}