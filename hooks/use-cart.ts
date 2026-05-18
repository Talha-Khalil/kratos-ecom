import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api'
import { useAuth } from '@/context/auth'

export function useCart() {
  const { user } = useAuth()
  return useQuery({
    queryKey: ['cart'],
    queryFn: api.cart.get,
    enabled: !!user,
  })
}

export function useAddToCart() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: api.cart.add,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['cart'] }),
  })
}

export function useUpdateCartItem() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, quantity }: { id: string; quantity: number }) =>
      api.cart.update(id, quantity),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['cart'] }),
  })
}

export function useRemoveCartItem() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: api.cart.remove,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['cart'] }),
  })
}

export function useClearCart() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: api.cart.clear,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['cart'] }),
  })
}
