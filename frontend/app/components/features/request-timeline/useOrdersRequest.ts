import { ordersRequest, requestLanes, type OrdersLoad } from './orders-page'

/**
 * The state of the hero: how many orders, how slow a query is, how the
 * customers are loaded, and the item the visitor has picked. An item that is
 * gone (fewer orders, one query) gives way to the query the page is about.
 */
export function useOrdersRequest() {
  const load = reactive<OrdersLoad>({ orders: 20, queryMs: 2.1, isEager: false })
  const pickedId = ref<string | null>(null)

  const request = computed(() => ordersRequest(load))
  const lanes = computed(() => requestLanes(request.value))
  const selected = computed(() => {
    const { items, mainId } = request.value
    return items.find(i => i.id === pickedId.value) ?? items.find(i => i.id === mainId)!
  })

  // Another way of loading: show its query again.
  watch(() => load.isEager, () => { pickedId.value = null })

  return { load, request, lanes, selected, pick: (id: string) => { pickedId.value = id } }
}
