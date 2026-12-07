import { request } from './http'
import type { PageResult, Product, ProductQuery } from './types'

export function fetchProducts(query: ProductQuery) {
  return request<PageResult<Product>>('/products', { query: { ...query } })
}

export function fetchProduct(id: string) {
  return request<Product>(`/products/${id}`)
}

export function createProduct(payload: Partial<Product>) {
  return request<Product>('/products', { method: 'POST', body: payload })
}

export function updateProduct(id: string, payload: Partial<Product>) {
  return request<Product>(`/products/${id}`, { method: 'PATCH', body: payload })
}

export function deleteProduct(id: string) {
  return request<{ id: string }>(`/products/${id}`, { method: 'DELETE' })
}