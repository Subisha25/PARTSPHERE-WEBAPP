import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Boxes, FileText, MapPin, ShoppingCart, Store, Wrench } from 'lucide-react';
import { api } from '../lib/api';
import { extractApiError, formatCurrency, formatDate, formatDateTime } from '../lib/utils';
import type { ApiResponse } from '../types';
import { AppLayout } from '../components/layout/AppLayout';
import { Alert, Badge, Card, CardContent, CardHeader, StatusBadge } from '../components/ui';

interface SupplierDoc {
  id: number;
  document_type: string;
  original_name: string;
  mime_type: string;
}

interface SuppliedPart {
  id: number;
  name: string;
  category_name: string | null;
  subcategory_name: string | null;
  part_number: string | null;
  brand: string | null;
  unit: string;
  available_stock: number;
  sold_quantity: number;
  purchase_price: number | null;
  selling_price: number;
  stock_status: string;
  is_active: boolean;
  images: Array<{ id: string | null; external_url: string | null; original_name: string }>;
}

interface SupplierDetail {
  id: number;
  vendor_code: string;
  shop_name: string;
  full_name: string;
  mobile: string;
  email: string | null;
  address: string;
  city: string;
  district: string | null;
  state: string;
  pincode: string | null;
  business_type: string | null;
  products_supplied: string | null;
  categories_supplied: string | null;
  status: string;
  rejection_reason: string | null;
  verified_at: string | null;
  documents: SupplierDoc[];
  supplied_parts: SuppliedPart[];
  stock_history: Array<{ id: number; movement_type: string; quantity_change: number; quantity_after: number; notes: string | null; created_at: string; part?: { name: string } }>;
  related_orders: Array<{ id: number; order_number: string; status: string; grand_total: string; created_at: string; technician_profile?: { workshop_name: string } }>;
  purchase_orders: Array<{ id: number; po_number: string; status: string; total_amount: string; created_at: string }>;
  summary: { total_parts: number; total_available_stock: number; total_sold_quantity: number; total_purchase_orders: number; total_related_orders: number };
}

function SupplierDocPreview({ supplierId, doc }: { supplierId: number; doc: SupplierDoc }) {
  const [url, setUrl] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    let obj: string | null = null;
    api.get<Blob>(`/admin/vendors/${supplierId}/documents/${doc.id}/file`, { responseType: 'blob' })
      .then((res) => {
        if (!active) return;
        obj = URL.createObjectURL(res.data);
        setUrl(obj);
      })
      .catch(() => undefined);
    return () => {
      active = false;
      if (obj) URL.revokeObjectURL(obj);
    };
  }, [supplierId, doc.id]);

  return (
    <div className="rounded-xl border border-[#E2EAE6] bg-white p-2 space-y-1.5">
      {url ? (
        doc.mime_type === 'application/pdf' ? (
          <iframe src={url} title={doc.original_name} className="w-full h-40 rounded border border-[#E2EAE6]" />
        ) : (
          <img src={url} alt={doc.original_name} className="w-full h-40 rounded object-cover" />
        )
      ) : (
        <div className="w-full h-40 rounded bg-[#F4F7F5] flex items-center justify-center text-xs text-[#8292A1]">Loading preview...</div>
      )}
      <p className="text-[11px] font-semibold text-[#102A35] truncate">{doc.document_type.replace(/_/g, ' ')}</p>
      <p className="text-[10px] text-[#8292A1] truncate">{doc.original_name}</p>
    </div>
  );
}

export function AdminSupplierDetailPage() {
  const { id } = useParams();
  const [supplier, setSupplier] = useState<SupplierDetail | null>(null);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    api.get<ApiResponse<SupplierDetail>>(`/admin/vendors/${id}`)
      .then((res) => setSupplier(res.data.data))
      .catch((err) => setError(extractApiError(err, 'Failed to load supplier details.')))
      .finally(() => setLoading(false));
  }, [id]);

  const filteredParts = (supplier?.supplied_parts ?? []).filter((p) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return p.name.toLowerCase().includes(q) || (p.part_number ?? '').toLowerCase().includes(q) || (p.category_name ?? '').toLowerCase().includes(q);
  });

  return (
    <AppLayout>
      <div className="space-y-5 animate-fade-in">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <Link to="/admin/suppliers" className="inline-flex items-center gap-1.5 text-xs text-[#5A6B7C] hover:text-[#102A35] mb-1">
              <ArrowLeft className="h-3.5 w-3.5" /> Back to Suppliers
            </Link>
            <h1 className="text-xl font-bold text-[#102A35] flex items-center gap-2">
              <Store className="h-5 w-5 text-[#147D72]" />
              {supplier?.shop_name ?? 'Supplier Details'}
            </h1>
            {supplier && <p className="text-xs font-mono text-[#5A6B7C]">{supplier.vendor_code} • No login access</p>}
          </div>
          {supplier && <StatusBadge status={supplier.status} />}
        </div>

        {error && <Alert variant="danger">{error}</Alert>}

        {loading && !supplier ? (
          <Card><CardContent className="h-44 animate-pulse bg-[#F4F7F5]" /></Card>
        ) : supplier && (
          <>
            {supplier.rejection_reason && (
              <Alert variant="danger" title="Rejection Reason">{supplier.rejection_reason}</Alert>
            )}

            {/* KPI Summary */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
              {[
                { label: 'Supplied Parts', value: supplier.summary.total_parts, icon: Wrench },
                { label: 'Available Stock', value: supplier.summary.total_available_stock, icon: Boxes },
                { label: 'Sold Quantity', value: supplier.summary.total_sold_quantity, icon: ShoppingCart },
                { label: 'Purchase Orders', value: supplier.summary.total_purchase_orders, icon: FileText },
                { label: 'Related Orders', value: supplier.summary.total_related_orders, icon: ShoppingCart },
              ].map((k) => {
                const Icon = k.icon;
                return (
                  <Card key={k.label}>
                    <CardContent className="p-4 flex items-center justify-between">
                      <div>
                        <p className="text-[11px] text-[#5A6B7C]">{k.label}</p>
                        <p className="text-xl font-bold text-[#102A35] font-mono mt-0.5">{k.value}</p>
                      </div>
                      <Icon className="h-5 w-5 text-[#147D72]/70" />
                    </CardContent>
                  </Card>
                );
              })}
            </div>

            {/* Info & Documents */}
            <div className="grid lg:grid-cols-3 gap-4">
              <Card>
                <CardHeader title="Supplier Information" />
                <CardContent className="text-xs space-y-2">
                  <p><strong>Contact Person:</strong> {supplier.full_name}</p>
                  <p><strong>Mobile:</strong> <span className="font-mono">{supplier.mobile}</span></p>
                  <p><strong>Email:</strong> {supplier.email || '—'}</p>
                  <p><strong>Business Type:</strong> {supplier.business_type || '—'}</p>
                  <p><strong>Products Supplied:</strong> {supplier.products_supplied || '—'}</p>
                  <p><strong>Categories:</strong> {supplier.categories_supplied || '—'}</p>
                  <p className="flex items-start gap-1 pt-1 border-t border-[#E2EAE6]">
                    <MapPin className="h-3.5 w-3.5 text-[#147D72] shrink-0 mt-0.5" />
                    <span>{supplier.address}, {supplier.city}{supplier.district ? `, ${supplier.district}` : ''}, {supplier.state} {supplier.pincode || ''}</span>
                  </p>
                  <p className="text-[#8292A1]">Verified On: {formatDate(supplier.verified_at)}</p>
                </CardContent>
              </Card>

              <Card className="lg:col-span-2">
                <CardHeader title={`Documents & Shop Photos (${supplier.documents.length})`} />
                <CardContent className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {supplier.documents.length === 0 ? (
                    <p className="text-xs text-[#8292A1] sm:col-span-3">No documents uploaded yet.</p>
                  ) : (
                    supplier.documents.map((doc) => <SupplierDocPreview key={doc.id} supplierId={supplier.id} doc={doc} />)
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Supplied Parts */}
            <Card>
              <CardHeader
                title={`Parts Supplied (${filteredParts.length})`}
                action={
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search part name, SKU, category..."
                    className="h-8 px-3 rounded-lg border border-[#CBD8D2] text-xs w-56 focus:outline-none focus:border-[#147D72]"
                  />
                }
              />
              <CardContent className="p-0 overflow-x-auto">
                <table className="w-full text-xs">
                  <thead className="bg-[#F4F7F5] text-[#5A6B7C] border-b border-[#E2EAE6]">
                    <tr>
                      <th className="text-left px-4 py-2.5">Part</th>
                      <th className="text-left px-4 py-2.5">Category</th>
                      <th className="text-left px-4 py-2.5">Part #</th>
                      <th className="text-right px-4 py-2.5">Available</th>
                      <th className="text-right px-4 py-2.5">Sold</th>
                      <th className="text-right px-4 py-2.5">Purchase</th>
                      <th className="text-right px-4 py-2.5">Selling</th>
                      <th className="text-left px-4 py-2.5">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2EAE6]">
                    {filteredParts.length === 0 ? (
                      <tr><td colSpan={8} className="px-4 py-6 text-center text-[#8292A1]">No parts mapped to this supplier yet.</td></tr>
                    ) : (
                      filteredParts.map((p) => (
                        <tr key={p.id}>
                          <td className="px-4 py-2.5 font-semibold text-[#102A35]">{p.name}</td>
                          <td className="px-4 py-2.5 text-[#5A6B7C]">{p.category_name}{p.subcategory_name ? ` / ${p.subcategory_name}` : ''}</td>
                          <td className="px-4 py-2.5 font-mono">{p.part_number || '—'}</td>
                          <td className="px-4 py-2.5 text-right font-mono">{p.available_stock} {p.unit}</td>
                          <td className="px-4 py-2.5 text-right font-mono">{p.sold_quantity}</td>
                          <td className="px-4 py-2.5 text-right font-mono">{p.purchase_price !== null ? formatCurrency(p.purchase_price) : '—'}</td>
                          <td className="px-4 py-2.5 text-right font-mono font-semibold">{formatCurrency(p.selling_price)}</td>
                          <td className="px-4 py-2.5"><Badge variant={p.stock_status === 'OUT_OF_STOCK' ? 'danger' : p.stock_status === 'LOW_STOCK' ? 'champagne' : 'emerald'}>{p.stock_status.replace(/_/g, ' ')}</Badge></td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </CardContent>
            </Card>

            {/* Stock History & Related Orders */}
            <div className="grid lg:grid-cols-2 gap-4">
              <Card>
                <CardHeader title="Stock History" />
                <CardContent className="p-0 max-h-72 overflow-y-auto">
                  <ul className="divide-y divide-[#E2EAE6] text-xs">
                    {supplier.stock_history.length === 0 ? (
                      <li className="px-4 py-5 text-center text-[#8292A1]">No stock movements yet.</li>
                    ) : (
                      supplier.stock_history.map((m) => (
                        <li key={m.id} className="px-4 py-2.5 flex justify-between gap-2">
                          <div>
                            <p className="font-semibold text-[#102A35]">{m.part?.name ?? 'Part'} • <span className={m.quantity_change >= 0 ? 'text-[#147D72]' : 'text-[#B42318]'}>{m.quantity_change >= 0 ? `+${m.quantity_change}` : m.quantity_change}</span></p>
                            <p className="text-[11px] text-[#5A6B7C]">{m.notes || m.movement_type}</p>
                          </div>
                          <span className="font-mono text-[10px] text-[#8292A1] whitespace-nowrap">{formatDateTime(m.created_at)}</span>
                        </li>
                      ))
                    )}
                  </ul>
                </CardContent>
              </Card>

              <Card>
                <CardHeader title="Related Orders" />
                <CardContent className="p-0 max-h-72 overflow-y-auto">
                  <ul className="divide-y divide-[#E2EAE6] text-xs">
                    {supplier.related_orders.length === 0 ? (
                      <li className="px-4 py-5 text-center text-[#8292A1]">No related orders yet.</li>
                    ) : (
                      supplier.related_orders.map((o) => (
                        <li key={o.id} className="px-4 py-2.5 flex items-center justify-between">
                          <Link to={`/admin/orders/${o.id}`} className="hover:underline">
                            <p className="font-mono font-semibold text-[#102A35]">{o.order_number}</p>
                            <p className="text-[11px] text-[#5A6B7C]">{o.technician_profile?.workshop_name}</p>
                          </Link>
                          <div className="text-right">
                            <p className="font-mono font-semibold">{formatCurrency(Number(o.grand_total))}</p>
                            <StatusBadge status={o.status} />
                          </div>
                        </li>
                      ))
                    )}
                  </ul>
                </CardContent>
              </Card>
            </div>
          </>
        )}
      </div>
    </AppLayout>
  );
}
