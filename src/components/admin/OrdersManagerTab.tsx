import {useCallback, useEffect, useMemo, useState} from 'react';
import {
  ChevronDown,
  ChevronUp,
  Loader2,
  MapPin,
  MessageCircle,
  Phone,
  RefreshCw,
  Search,
  ShoppingBag,
} from 'lucide-react';
import {useToast} from '../../context/ToastContext';
import {buildWhatsAppUrl, formatPkr, normalizePkWhatsAppDigits} from '../../data/verifiedData';
import {
  fetchAllOrdersAdmin,
  fetchOrderItemsAdmin,
  updateOrderStatusAdmin,
  type AdminOrderItemRecord,
  type AdminOrderRecord,
} from '../../services/adminService';
import {parseUserFacingError, type OrderStatus} from '../../services/orderService';

const ORDER_STATUS_META: Record<OrderStatus, {label: string; colorClass: string}> = {
  pending: {label: 'Pending', colorClass: 'text-[#96702E]'},
  confirmed: {label: 'Confirmed', colorClass: 'text-[#1D4E89]'},
  preparing: {label: 'Preparing', colorClass: 'text-[#9A5B13]'},
  out_for_delivery: {label: 'Out for Delivery', colorClass: 'text-[#1D4E89]'},
  completed: {label: 'Completed', colorClass: 'text-[#2D6A4F]'},
  cancelled: {label: 'Cancelled', colorClass: 'text-[#8C3F2B]'},
};

export function OrdersManagerTab({onCountChange}: {onCountChange?: (pending: number) => void}) {
  const {notify} = useToast();
  const [orders, setOrders] = useState<AdminOrderRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyOrder, setBusyOrder] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | OrderStatus>('all');
  const [typeFilter, setTypeFilter] = useState<'all' | 'delivery' | 'pickup'>('all');

  const [expandedOrder, setExpandedOrder] = useState<string | null>(null);
  const [itemsCache, setItemsCache] = useState<Record<string, AdminOrderItemRecord[]>>({});
  const [itemsLoading, setItemsLoading] = useState<string | null>(null);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await fetchAllOrdersAdmin(120);
      setOrders(list);
      onCountChange?.(list.filter((o) => o.status === 'pending').length);
    } catch (err) {
      setError(parseUserFacingError(err).message);
    } finally {
      setLoading(false);
    }
  }, [onCountChange]);

  useEffect(() => {
    void loadOrders();
  }, [loadOrders]);

  const kpis = useMemo(() => {
    const pending = orders.filter((o) => o.status === 'pending').length;
    const completed = orders.filter((o) => o.status === 'completed').length;
    const revenuePkr = orders
      .filter((o) => o.status !== 'cancelled')
      .reduce((sum, o) => sum + o.totalPkr, 0);
    return {total: orders.length, pending, completed, revenuePkr};
  }, [orders]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return orders.filter((o) => {
      if (statusFilter !== 'all' && o.status !== statusFilter) return false;
      if (typeFilter !== 'all' && o.orderType !== typeFilter) return false;
      if (q) {
        const hay = `${o.orderNumber} ${o.customerName} ${o.customerPhone} ${o.deliveryAddress}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [orders, statusFilter, typeFilter, searchQuery]);

  const handleToggleItems = async (orderNumber: string) => {
    if (expandedOrder === orderNumber) {
      setExpandedOrder(null);
      return;
    }
    setExpandedOrder(orderNumber);
    if (itemsCache[orderNumber]) return;
    setItemsLoading(orderNumber);
    try {
      const lines = await fetchOrderItemsAdmin(orderNumber);
      setItemsCache((prev) => ({...prev, [orderNumber]: lines}));
    } catch (err) {
      notify(parseUserFacingError(err).message, 'info');
    } finally {
      setItemsLoading(null);
    }
  };

  const handleStatusUpdate = async (orderNumber: string, nextStatus: OrderStatus) => {
    setBusyOrder(orderNumber);
    try {
      await updateOrderStatusAdmin(orderNumber, nextStatus);
      setOrders((prev) => {
        const updated = prev.map((o) =>
          o.orderNumber === orderNumber ? {...o, status: nextStatus} : o
        );
        onCountChange?.(updated.filter((o) => o.status === 'pending').length);
        return updated;
      });
      notify(`Order ${orderNumber} updated to ${ORDER_STATUS_META[nextStatus].label}`, 'success');
    } catch (err) {
      notify(parseUserFacingError(err).message, 'info');
    } finally {
      setBusyOrder(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-[#1A1815]/10 p-5">
          <p className="text-xs uppercase tracking-[0.12em] text-[#5E564A]">Total Orders</p>
          <p className="mt-2 font-display text-4xl font-semibold text-[#1A1815] tabular-nums">
            {kpis.total}
          </p>
        </div>
        <div className="bg-white border border-[#1A1815]/10 p-5">
          <p className="text-xs uppercase tracking-[0.12em] text-[#96702E]">Pending</p>
          <p className="mt-2 font-display text-4xl font-semibold text-[#96702E] tabular-nums">
            {kpis.pending}
          </p>
        </div>
        <div className="bg-white border border-[#1A1815]/10 p-5">
          <p className="text-xs uppercase tracking-[0.12em] text-[#2D6A4F]">Completed</p>
          <p className="mt-2 font-display text-4xl font-semibold text-[#2D6A4F] tabular-nums">
            {kpis.completed}
          </p>
        </div>
        <div className="bg-white border border-[#1A1815]/10 p-5">
          <p className="text-xs uppercase tracking-[0.12em] text-[#5E564A]">Recorded Revenue</p>
          <p className="mt-2 font-display text-3xl font-semibold text-[#1A1815] tabular-nums" dir="ltr">
            {formatPkr(kpis.revenuePkr)}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-5 relative">
          <Search className="w-4 h-4 text-[#5E564A] absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search order #, customer, phone, or address..."
            className="w-full ps-9 pe-3 py-2.5 text-sm bg-white border border-[#1A1815]/15 focus:outline-none focus:border-[#C9A45E]"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'all' | OrderStatus)}
          className="md:col-span-3 px-3 py-2.5 text-sm bg-white border border-[#1A1815]/15 focus:outline-none focus:border-[#C9A45E]"
        >
          <option value="all">All Statuses</option>
          {(Object.keys(ORDER_STATUS_META) as OrderStatus[]).map((s) => (
            <option key={s} value={s}>
              {ORDER_STATUS_META[s].label}
            </option>
          ))}
        </select>
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value as 'all' | 'delivery' | 'pickup')}
          className="md:col-span-2 px-3 py-2.5 text-sm bg-white border border-[#1A1815]/15 focus:outline-none focus:border-[#C9A45E]"
        >
          <option value="all">All Types</option>
          <option value="delivery">Delivery</option>
          <option value="pickup">Pickup</option>
        </select>
        <button
          type="button"
          onClick={() => void loadOrders()}
          disabled={loading}
          className="md:col-span-2 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-semibold border border-[#1A1815]/15 bg-white hover:border-[#96702E] hover:text-[#96702E] cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      {error && (
        <div className="p-4 bg-[#8C3F2B]/10 border border-[#8C3F2B]/30 text-sm text-[#6B2B1C]">
          {error}
        </div>
      )}

      {loading ? (
        <div className="bg-white border border-[#1A1815]/10 p-10 flex items-center justify-center gap-3 text-sm text-[#5E564A]">
          <Loader2 className="w-4 h-4 animate-spin text-[#96702E]" />
          <span>Loading orders...</span>
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white border border-[#1A1815]/10 p-12 text-center space-y-2">
          <ShoppingBag className="w-8 h-8 text-[#96702E]/50 mx-auto" strokeWidth={1.3} />
          <p className="text-sm text-[#5E564A]">No orders match your current filters.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((order) => {
            const meta = ORDER_STATUS_META[order.status] ?? ORDER_STATUS_META.pending;
            const isExpanded = expandedOrder === order.orderNumber;
            const isBusy = busyOrder === order.orderNumber;
            const cachedItems = itemsCache[order.orderNumber];
            const waMsg = `Assalam-o-Alaikum ${order.customerName}, regarding your Dawat-e-Khaas order ${order.orderNumber} (${formatPkr(order.totalPkr)} COD):`;

            return (
              <article
                key={order.orderNumber}
                className="bg-white border border-[#1A1815]/10 p-5 sm:p-6 space-y-4"
              >
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-3">
                      <span
                        className="font-display text-2xl font-semibold text-[#1A1815] tabular-nums"
                        dir="ltr"
                      >
                        {order.orderNumber}
                      </span>
                      <span className={`text-xs font-semibold ${meta.colorClass}`}>
                        {meta.label}
                      </span>
                      <span className="text-xs text-[#5E564A]">
                        · {order.orderType === 'pickup' ? 'Pickup' : 'Delivery'} · {order.paymentMethod}
                      </span>
                    </div>
                    <p className="text-sm font-medium text-[#1A1815]">{order.customerName}</p>
                    <div className="flex flex-wrap items-center gap-4 text-xs text-[#5E564A]">
                      <a
                        href={`tel:${order.customerPhone.replace(/\s+/g, '')}`}
                        className="inline-flex items-center gap-1 hover:text-[#96702E] tabular-nums"
                        dir="ltr"
                      >
                        <Phone className="w-3.5 h-3.5" />
                        <span>{order.customerPhone}</span>
                      </a>
                      <a
                        href={buildWhatsAppUrl(
                          waMsg,
                          normalizePkWhatsAppDigits(order.customerPhone)
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 hover:text-[#96702E]"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        <span>WhatsApp</span>
                      </a>
                      <span>{order.createdAtLabel}</span>
                    </div>
                    {order.orderType === 'delivery' && order.deliveryAddress && (
                      <p className="text-xs text-[#5E564A] flex items-start gap-1.5 pt-1">
                        <MapPin className="w-3.5 h-3.5 text-[#96702E] shrink-0 mt-0.5" />
                        <span>
                          {order.deliveryAddress}, {order.city}
                        </span>
                      </p>
                    )}
                  </div>

                  <div className="md:text-end space-y-1">
                    <p className="font-display text-2xl font-semibold text-[#1A1815] tabular-nums" dir="ltr">
                      {formatPkr(order.totalPkr)}
                    </p>
                    <p className="text-xs text-[#5E564A] tabular-nums">
                      {order.itemCount} {order.itemCount === 1 ? 'item' : 'items'}
                      {order.deliveryFeePending ? ' · Fee pending' : ''}
                      {order.inquiryItemsCount > 0
                        ? ` · ${order.inquiryItemsCount} inquiry`
                        : ''}
                    </p>
                  </div>
                </div>

                {order.instructions && (
                  <p className="text-xs text-[#5E564A] bg-[#F5F0E6] p-3 leading-relaxed">
                    <strong className="text-[#1A1815]">Instructions: </strong>
                    {order.instructions}
                  </p>
                )}

                {/* Expandable Line Items */}
                <div>
                  <button
                    type="button"
                    onClick={() => void handleToggleItems(order.orderNumber)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#96702E] hover:text-[#1A1815] cursor-pointer"
                  >
                    {isExpanded ? (
                      <ChevronUp className="w-3.5 h-3.5" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5" />
                    )}
                    <span>{isExpanded ? 'Hide Items' : 'View Ordered Items'}</span>
                  </button>

                  {isExpanded && (
                    <div className="mt-3 p-4 bg-[#F5F0E6] text-xs space-y-2">
                      {itemsLoading === order.orderNumber ? (
                        <div className="flex items-center gap-2 text-[#5E564A]">
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          <span>Loading line items...</span>
                        </div>
                      ) : !cachedItems || cachedItems.length === 0 ? (
                        <p className="text-[#5E564A]">No line items recorded.</p>
                      ) : (
                        <ul className="divide-y divide-[#1A1815]/10">
                          {cachedItems.map((line) => (
                            <li
                              key={line.id}
                              className="py-2 flex items-center justify-between gap-4"
                            >
                              <span>
                                <strong className="tabular-nums">{line.quantity}×</strong>{' '}
                                {line.dishName}
                              </span>
                              <span className="font-semibold tabular-nums" dir="ltr">
                                {line.priceOnInquiry
                                  ? 'Price on inquiry'
                                  : formatPkr(line.lineTotalPkr)}
                              </span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )}
                </div>

                {/* Status Actions */}
                <div className="pt-3 border-t border-[#1A1815]/10 flex flex-wrap items-center gap-2">
                  {isBusy && (
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-[#96702E] me-1" />
                  )}
                  {(
                    ['pending', 'confirmed', 'preparing', 'out_for_delivery', 'completed', 'cancelled'] as OrderStatus[]
                  ).map((st) => {
                    const active = order.status === st;
                    return (
                      <button
                        key={st}
                        type="button"
                        disabled={isBusy || active}
                        onClick={() => void handleStatusUpdate(order.orderNumber, st)}
                        className={`px-3 py-1.5 text-xs font-medium border transition-colors cursor-pointer disabled:cursor-default ${
                          active
                            ? 'bg-[#141311] border-[#141311] text-[#C9A45E]'
                            : st === 'cancelled'
                              ? 'border-[#8C3F2B]/30 text-[#8C3F2B] hover:bg-[#8C3F2B] hover:text-white'
                              : 'border-[#1A1815]/15 text-[#5E564A] hover:border-[#96702E] hover:text-[#1A1815]'
                        }`}
                      >
                        {ORDER_STATUS_META[st].label}
                      </button>
                    );
                  })}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
