import { queryOptions } from '@tanstack/react-query'
import type { SearchResponse } from '../model/search'
import { apiRequest } from '@/shared/api'
import http from '@/shared/constants/http'

async function search(term: string, signal: AbortSignal): Promise<SearchResponse> {
  const query = new URLSearchParams({ string: term })

  return apiRequest<SearchResponse>(`/search?${query.toString()}`, {
    method: http.method.get,
    signal,
  })
}

export const searchQuery = (accountId: string, term: string) => queryOptions({
  queryKey: ['home', 'directory-search', accountId, term] as const,
  queryFn: ({ signal }) => search(term, signal),
  enabled: Boolean(accountId && term),
  retry: false,
})
