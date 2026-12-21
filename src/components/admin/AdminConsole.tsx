"use client";

import { useCallback, useEffect, useState } from "react";
import {
  BarChart3,
  Check,
  Layers,
  Mail,
  MapPin,
  MessageSquare,
  Package,
  Percent,
  Plus,
  ShoppingCart,
  Sparkles,
  Star,
  Store,
  Tag,
  Trash2,
  Users,
  Wrench,
  FileText,
  Image as ImageIcon,
} from "lucide-react";
import { formatINR } from "@/lib/format";

type TabId =
  | "analytics"
  | "products"
  | "categories"
  | "brands"
  | "inventory"
  | "orders"
  | "customers"
  | "coupons"
  | "banners"
  | "blogs"
  | "stores"
  | "enquiries"
  | "reviews"
  | "newsletter";

interface AdminOverviewData {
  analytics: {
    totalRevenue: number;
    totalOrders: number;
    totalProducts: number;
    totalCustomers: number;
    lowStockCount: number;
    pendingEnquiries: number;
    pendingReviews: number;
    subscribersCount: number;
  };
  products: Array<{
    id: string;
    name: string;
    sku: string;
    price: number;
    discountPrice: number | null;
    isActive: boolean;
    isTrending: boolean;
    isLuxury: boolean;
    brand: { id: string; name: string };
    category: { id: string; name: string };
    inventory: { quantity: number; lowStockThreshold: number } | null;
  }>;
  brands: Array<{
    id: string;
    name: string;
    slug: string;
    country: string | null;
    isFeatured: boolean;
    isActive: boolean;
  }>;
  categories: Array<{
    id: string;
    name: string;
    slug: string;
    description: string | null;
  }>;
  orders: Array<{
    id: string;
    orderNumber: string;
    status: string;
    paymentMethod: string;
    paymentStatus: string;
    totalAmount: number;
    trackingNumber: string | null;
    createdAt: string;
    guestEmail: string | null;
    user: { email: string; fullName: string | null } | null;
  }>;
  customers: Array<{
    id: string;
    email: string;
    fullName: string | null;
    role: string;
    createdAt: string;
    _count: { orders: number };
  }>;
  coupons: Array<{
    id: string;
    code: string;
    discountType: string;
    discountValue: number;
    minOrderAmount: number;
    usedCount: number;
    isActive: boolean;
  }>;
  banners: Array<{
    id: string;
    placement: string;
    title: string;
    subtitle: string | null;
    imageUrl: string | null;
    ctaHref: string | null;
    isActive: boolean;
  }>;
  blogs: Array<{
    id: string;
    title: string;
    slug: string;
    category: string;
    isPublished: boolean;
  }>;
  stores: Array<{
    id: string;
    name: string;
    city: string;
    state: string;
    phone: string;
    isFlagship: boolean;
    isActive: boolean;
  }>;
  enquiries: Array<{
    id: string;
    name: string;
    email: string;
    phone: string;
    brand: string;
    serviceType: string;
    message: string;
    status: string;
  }>;
  reviews: Array<{
    id: string;
    authorName: string;
    rating: number;
    comment: string;
    isVerified: boolean;
    isApproved: boolean;
    product: { name: string };
  }>;
  subscribers: Array<{
    id: string;
    email: string;
    isActive: boolean;
    createdAt: string;
  }>;
}

const TABS: Array<{ id: TabId; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: "analytics", label: "Analytics", icon: BarChart3 },
  { id: "products", label: "Products", icon: Package },
  { id: "categories", label: "Categories", icon: Layers },
  { id: "brands", label: "Brands", icon: Tag },
  { id: "inventory", label: "Inventory", icon: Store },
  { id: "orders", label: "Orders", icon: ShoppingCart },
  { id: "customers", label: "Customers", icon: Users },
  { id: "coupons", label: "Coupons", icon: Percent },
  { id: "banners", label: "Banners & CMS", icon: ImageIcon },
  { id: "blogs", label: "Blog Stories", icon: FileText },
  { id: "stores", label: "Stores", icon: MapPin },
  { id: "enquiries", label: "Service Enquiries", icon: Wrench },
  { id: "reviews", label: "Reviews", icon: Star },
  { id: "newsletter", label: "Newsletter", icon: Mail },
];

export function AdminConsole() {
  const [tab, setTab] = useState<TabId>("analytics");
  const [data, setData] = useState<AdminOverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // New Product Form + AI Description Generator
  const [prodForm, setProdForm] = useState({
    name: "",
    sku: "",
    brandId: "",
    categoryId: "",
    gender: "MEN",
    price: "",
    discountPrice: "",
    stock: "10",
    movement: "Quartz",
    caseMaterial: "Alloy",
    caseDiameter: "40 mm",
    dialColor: "Black",
    strapMaterial: "Synthetic Leather",
    waterResistance: "Splash resistant",
    imageUrl: "/images/watch-steel-blue.jpg",
    shortSummary: "",
    description: "",
    seoTitle: "",
    seoDescription: "",
    isTrending: true,
    isLuxury: false,
  });
  const [aiGenerating, setAiGenerating] = useState(false);

  // Simple creation states for other modules
  const [newBrand, setNewBrand] = useState({ name: "", country: "India", description: "" });
  const [newCat, setNewCat] = useState({ name: "", description: "" });
  const [newCoupon, setNewCoupon] = useState({
    code: "",
    discountType: "PERCENTAGE",
    discountValue: "10",
    minOrderAmount: "200",
  });
  const [newBanner, setNewBanner] = useState({
    placement: "ANNOUNCEMENT",
    title: "",
    subtitle: "",
    imageUrl: "/images/hero-chronograph.jpg",
    ctaLabel: "Shop Now",
    ctaHref: "/shop",
  });
  const [newBlog, setNewBlog] = useState({
    title: "",
    category: "Watch Guide",
    excerpt: "",
    content: "",
    coverImage: "/images/watchmaker-craft.jpg",
  });
  const [newStore, setNewStore] = useState({
    name: "",
    city: "",
    state: "",
    address: "",
    phone: "",
  });

  const fetchOverview = useCallback(async (signal?: AbortSignal) => {
    const res = await fetch("/api/admin/overview", { cache: "no-store", signal });
    const json = (await res.json()) as AdminOverviewData & { error?: string };
    return { ok: res.ok, json };
  }, []);

  const applyOverview = useCallback((ok: boolean, json: AdminOverviewData & { error?: string }) => {
    if (!ok) {
      setError(json.error || "Unable to load admin console");
      return;
    }
    setData(json);
    setProdForm((prev) => ({
      ...prev,
      brandId: prev.brandId || json.brands?.[0]?.id || "",
      categoryId: prev.categoryId || json.categories?.[0]?.id || "",
    }));
  }, []);

  const loadData = useCallback(
    async (showSpinner = false) => {
      if (showSpinner) setLoading(true);
      setError(null);
      try {
        const { ok, json } = await fetchOverview();
        applyOverview(ok, json);
      } catch {
        setError("Failed to fetch admin overview.");
      } finally {
        setLoading(false);
      }
    },
    [applyOverview, fetchOverview]
  );

  useEffect(() => {
    const controller = new AbortController();
    fetchOverview(controller.signal)
      .then(({ ok, json }) => {
        if (!controller.signal.aborted) applyOverview(ok, json);
      })
      .catch(() => {
        if (!controller.signal.aborted) setError("Failed to fetch admin overview.");
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [applyOverview, fetchOverview]);

  const mutate = async (
    method: "POST" | "PATCH" | "DELETE",
    payload?: Record<string, unknown>,
    deleteQuery?: string
  ) => {
    setNotice(null);
    const url =
      method === "DELETE" && deleteQuery
        ? `/api/admin/resource?${deleteQuery}`
        : "/api/admin/resource";
    const res = await fetch(url, {
      method,
      headers: method === "DELETE" ? undefined : { "Content-Type": "application/json" },
      body: method === "DELETE" ? undefined : JSON.stringify(payload),
    });
    const json = await res.json();
    if (!res.ok) {
      setNotice(`Error: ${json.error || "Action failed"}`);
      return false;
    }
    setNotice("Changes saved to MongoDB.");
    await loadData();
    return true;
  };

  const handleGenerateAiCopy = async () => {
    if (!prodForm.name.trim()) {
      setNotice("Enter a watch name before generating AI copy.");
      return;
    }
    setAiGenerating(true);
    try {
      const brandName =
        data?.brands.find((b) => b.id === prodForm.brandId)?.name || "Sree Velan";
      const res = await fetch("/api/ai/generate-description", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: prodForm.name,
          brand: brandName,
          movement: prodForm.movement,
          caseMaterial: prodForm.caseMaterial,
          dialColor: prodForm.dialColor,
          waterResistance: prodForm.waterResistance,
        }),
      });
      const ai = await res.json();
      if (res.ok) {
        setProdForm((prev) => ({
          ...prev,
          shortSummary: ai.shortSummary || prev.shortSummary,
          description: ai.description || prev.description,
          seoTitle: ai.seoTitle || prev.seoTitle,
          seoDescription: ai.seoDescription || prev.seoDescription,
        }));
        setNotice("AI draft generated — review and edit before publishing.");
      }
    } finally {
      setAiGenerating(false);
    }
  };

  if (loading) {
    return (
      <div className="p-12 text-center text-sm text-[#666666]">
        Loading Sree Velan Admin Console...
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="max-w-xl mx-auto my-12 p-8 border border-[#E5E2DC] bg-[#FAF8F5] text-center space-y-3">
        <h2 className="font-editorial text-2xl">Admin Console Unavailable</h2>
        <p className="text-sm text-[#666666]">{error}</p>
      </div>
    );
  }

  return (
    <div className="atelier-container py-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[#E3DFD4] mb-6">
        <div>
          <h1 className="font-editorial text-3xl sm:text-4xl font-medium text-[#0B1B34]">
            Store &amp; Content Management
          </h1>
          <p className="text-sm text-[#434E61] mt-1">
            Sree Velan Watch House — Catalog, Inventory, Orders &amp; Storefront CMS
          </p>
        </div>
        {notice && (
          <span className="px-4 py-2 bg-[#0B1B34] text-[#DFC073] text-xs font-medium">
            {notice}
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Sidebar Nav */}
        <aside className="lg:col-span-3 flex lg:flex-col gap-1.5 overflow-x-auto pb-2">
          {TABS.map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`flex items-center gap-2.5 px-4 py-2.5 text-xs font-medium tracking-wider uppercase whitespace-nowrap border transition-colors ${
                  active
                    ? "bg-[#111111] text-white border-[#111111]"
                    : "bg-[#FAF8F5] text-[#333333] border-[#E5E2DC] hover:border-[#C5A059]"
                }`}
              >
                <Icon className="w-4 h-4 text-[#C5A059]" />
                {t.label}
              </button>
            );
          })}
        </aside>

        {/* Main Workspace */}
        <div className="lg:col-span-9 space-y-6">
          {tab === "analytics" && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {[
                  { label: "Total Revenue", val: formatINR(data.analytics.totalRevenue) },
                  { label: "Orders Placed", val: data.analytics.totalOrders },
                  { label: "Active Watches", val: data.analytics.totalProducts },
                  { label: "Low Stock Alerts", val: data.analytics.lowStockCount },
                  { label: "Registered Clients", val: data.analytics.totalCustomers },
                  { label: "New Service Requests", val: data.analytics.pendingEnquiries },
                  { label: "Pending Reviews", val: data.analytics.pendingReviews },
                  { label: "Newsletter List", val: data.analytics.subscribersCount },
                ].map((kpi) => (
                  <div key={kpi.label} className="p-5 border border-[#E5E2DC] bg-[#FAF8F5]">
                    <p className="text-[10px] uppercase tracking-[0.18em] text-[#777777]">
                      {kpi.label}
                    </p>
                    <p className="font-editorial text-3xl font-semibold text-[#111111] mt-2">
                      {kpi.val}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === "products" && (
            <div className="space-y-8">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const ok = await mutate("POST", { resource: "product", data: prodForm });
                  if (ok) {
                    setProdForm((prev) => ({
                      ...prev,
                      name: "",
                      sku: "",
                      price: "",
                      discountPrice: "",
                      shortSummary: "",
                      description: "",
                      seoTitle: "",
                      seoDescription: "",
                    }));
                  }
                }}
                className="p-6 border border-[#E5E2DC] bg-[#FAF8F5] space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="font-editorial text-2xl font-medium">
                    Add New Watch
                  </h2>
                  <button
                    type="button"
                    disabled={aiGenerating}
                    onClick={handleGenerateAiCopy}
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#111111] text-[#C5A059] text-xs uppercase tracking-wider"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    {aiGenerating ? "Generating..." : "AI Draft Description & SEO"}
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    required
                    placeholder="Watch Name *"
                    value={prodForm.name}
                    onChange={(e) => setProdForm({ ...prodForm, name: e.target.value })}
                    className="px-3 py-2 text-xs bg-white border border-[#E5E2DC]"
                  />
                  <input
                    required
                    placeholder="SKU (e.g. SVW-ANA-005) *"
                    value={prodForm.sku}
                    onChange={(e) => setProdForm({ ...prodForm, sku: e.target.value })}
                    className="px-3 py-2 text-xs bg-white border border-[#E5E2DC]"
                  />
                  <select
                    value={prodForm.brandId}
                    onChange={(e) => setProdForm({ ...prodForm, brandId: e.target.value })}
                    className="px-3 py-2 text-xs bg-white border border-[#E5E2DC]"
                  >
                    {data.brands.map((b) => (
                      <option key={b.id} value={b.id}>{b.name}</option>
                    ))}
                  </select>
                  <select
                    value={prodForm.categoryId}
                    onChange={(e) => setProdForm({ ...prodForm, categoryId: e.target.value })}
                    className="px-3 py-2 text-xs bg-white border border-[#E5E2DC]"
                  >
                    {data.categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                  <select
                    value={prodForm.gender}
                    onChange={(e) => setProdForm({ ...prodForm, gender: e.target.value })}
                    className="px-3 py-2 text-xs bg-white border border-[#E5E2DC]"
                  >
                    <option value="MEN">Men</option>
                    <option value="WOMEN">Women</option>
                    <option value="UNISEX">Unisex</option>
                  </select>
                  <input
                    required
                    type="number"
                    placeholder="MRP (INR) *"
                    value={prodForm.price}
                    onChange={(e) => setProdForm({ ...prodForm, price: e.target.value })}
                    className="px-3 py-2 text-xs bg-white border border-[#E5E2DC]"
                  />
                  <input
                    type="number"
                    placeholder="Offer Price (Optional)"
                    value={prodForm.discountPrice}
                    onChange={(e) => setProdForm({ ...prodForm, discountPrice: e.target.value })}
                    className="px-3 py-2 text-xs bg-white border border-[#E5E2DC]"
                  />
                  <input
                    type="number"
                    placeholder="Initial Stock"
                    value={prodForm.stock}
                    onChange={(e) => setProdForm({ ...prodForm, stock: e.target.value })}
                    className="px-3 py-2 text-xs bg-white border border-[#E5E2DC]"
                  />
                  <input
                    placeholder="Image path, e.g. /images/my-watch.jpg"
                    value={prodForm.imageUrl}
                    onChange={(e) => setProdForm({ ...prodForm, imageUrl: e.target.value })}
                    className="px-3 py-2 text-xs bg-white border border-[#E5E2DC]"
                  />
                </div>

                <input
                  placeholder="Short Summary"
                  value={prodForm.shortSummary}
                  onChange={(e) => setProdForm({ ...prodForm, shortSummary: e.target.value })}
                  className="w-full px-3 py-2 text-xs bg-white border border-[#E5E2DC]"
                />
                <textarea
                  required
                  rows={3}
                  placeholder="Full Description (Review AI draft before publishing) *"
                  value={prodForm.description}
                  onChange={(e) => setProdForm({ ...prodForm, description: e.target.value })}
                  className="w-full px-3 py-2 text-xs bg-white border border-[#E5E2DC]"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    placeholder="SEO Title"
                    value={prodForm.seoTitle}
                    onChange={(e) => setProdForm({ ...prodForm, seoTitle: e.target.value })}
                    className="px-3 py-2 text-xs bg-white border border-[#E5E2DC]"
                  />
                  <input
                    placeholder="SEO Meta Description"
                    value={prodForm.seoDescription}
                    onChange={(e) => setProdForm({ ...prodForm, seoDescription: e.target.value })}
                    className="px-3 py-2 text-xs bg-white border border-[#E5E2DC]"
                  />
                </div>

                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#111111] text-white text-xs uppercase tracking-widest"
                >
                  <Plus className="w-4 h-4 text-[#C5A059]" />
                  Approve & Publish Watch
                </button>
              </form>

              <div className="border border-[#E5E2DC] overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-[#FAF8F5] border-b border-[#E5E2DC] uppercase tracking-wider text-[10px]">
                    <tr>
                      <th className="p-3">Watch</th>
                      <th className="p-3">Brand</th>
                      <th className="p-3">Price</th>
                      <th className="p-3">Flags</th>
                      <th className="p-3">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.products.map((p) => (
                      <tr key={p.id} className="border-b border-[#F2EFE9]">
                        <td className="p-3 font-medium">
                          {p.name}
                          <span className="block text-[10px] text-[#777777]">{p.sku}</span>
                        </td>
                        <td className="p-3">{p.brand.name}</td>
                        <td className="p-3">{formatINR(p.discountPrice ?? p.price)}</td>
                        <td className="p-3 space-x-1">
                          <button
                            type="button"
                            onClick={() =>
                              mutate("PATCH", {
                                resource: "product",
                                id: p.id,
                                data: { isTrending: !p.isTrending },
                              })
                            }
                            className={`px-2 py-0.5 border text-[10px] ${
                              p.isTrending ? "bg-[#111111] text-[#C5A059]" : "bg-white"
                            }`}
                          >
                            Trending
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              mutate("PATCH", {
                                resource: "product",
                                id: p.id,
                                data: { isActive: !p.isActive },
                              })
                            }
                            className={`px-2 py-0.5 border text-[10px] ${
                              p.isActive ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"
                            }`}
                          >
                            {p.isActive ? "Active" : "Hidden"}
                          </button>
                        </td>
                        <td className="p-3">
                          <button
                            type="button"
                            onClick={() => mutate("DELETE", undefined, `resource=product&id=${p.id}`)}
                            className="text-red-700 hover:underline"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === "categories" && (
            <div className="space-y-6">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (await mutate("POST", { resource: "category", data: newCat })) {
                    setNewCat({ name: "", description: "" });
                  }
                }}
                className="p-5 border border-[#E5E2DC] bg-[#FAF8F5] flex flex-wrap gap-3"
              >
                <input
                  required
                  placeholder="Category Name"
                  value={newCat.name}
                  onChange={(e) => setNewCat({ ...newCat, name: e.target.value })}
                  className="px-3 py-2 text-xs bg-white border border-[#E5E2DC]"
                />
                <input
                  placeholder="Description"
                  value={newCat.description}
                  onChange={(e) => setNewCat({ ...newCat, description: e.target.value })}
                  className="flex-1 px-3 py-2 text-xs bg-white border border-[#E5E2DC]"
                />
                <button type="submit" className="px-5 py-2 bg-[#111111] text-white text-xs uppercase">
                  Add Category
                </button>
              </form>

              <div className="space-y-2">
                {data.categories.map((c) => (
                  <div key={c.id} className="p-4 border border-[#E5E2DC] flex items-center justify-between text-sm">
                    <div>
                      <p className="font-medium">{c.name}</p>
                      <p className="text-xs text-[#666666]">{c.description}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => mutate("DELETE", undefined, `resource=category&id=${c.id}`)}
                      className="text-red-700"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === "brands" && (
            <div className="space-y-6">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (await mutate("POST", { resource: "brand", data: newBrand })) {
                    setNewBrand({ name: "", country: "India", description: "" });
                  }
                }}
                className="p-5 border border-[#E5E2DC] bg-[#FAF8F5] grid grid-cols-1 sm:grid-cols-4 gap-3"
              >
                <input
                  required
                  placeholder="Brand Name"
                  value={newBrand.name}
                  onChange={(e) => setNewBrand({ ...newBrand, name: e.target.value })}
                  className="px-3 py-2 text-xs bg-white border border-[#E5E2DC]"
                />
                <input
                  placeholder="Country"
                  value={newBrand.country}
                  onChange={(e) => setNewBrand({ ...newBrand, country: e.target.value })}
                  className="px-3 py-2 text-xs bg-white border border-[#E5E2DC]"
                />
                <input
                  placeholder="Description"
                  value={newBrand.description}
                  onChange={(e) => setNewBrand({ ...newBrand, description: e.target.value })}
                  className="px-3 py-2 text-xs bg-white border border-[#E5E2DC]"
                />
                <button type="submit" className="px-4 py-2 bg-[#111111] text-white text-xs uppercase">
                  Add Brand
                </button>
              </form>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {data.brands.map((b) => (
                  <div key={b.id} className="p-4 border border-[#E5E2DC] flex items-center justify-between">
                    <div>
                      <p className="font-medium text-sm">{b.name}</p>
                      <p className="text-xs text-[#666666]">{b.country}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          mutate("PATCH", {
                            resource: "brand",
                            id: b.id,
                            data: { isActive: !b.isActive },
                          })
                        }
                        className="text-[11px] px-2.5 py-1 border border-[#E5E2DC]"
                      >
                        {b.isActive ? "Active" : "Paused"}
                      </button>
                      <button
                        type="button"
                        onClick={() => mutate("DELETE", undefined, `resource=brand&id=${b.id}`)}
                        className="text-red-700"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === "inventory" && (
            <div className="border border-[#E5E2DC]">
              <table className="w-full text-xs text-left">
                <thead className="bg-[#FAF8F5] border-b border-[#E5E2DC] uppercase text-[10px]">
                  <tr>
                    <th className="p-3">SKU</th>
                    <th className="p-3">Watch</th>
                    <th className="p-3">Stock Qty</th>
                    <th className="p-3">Adjust</th>
                  </tr>
                </thead>
                <tbody>
                  {data.products.map((p) => {
                    const qty = p.inventory?.quantity ?? 0;
                    const low = qty <= (p.inventory?.lowStockThreshold ?? 3);
                    return (
                      <tr key={p.id} className="border-b border-[#F2EFE9]">
                        <td className="p-3">{p.sku}</td>
                        <td className="p-3 font-medium">{p.name}</td>
                        <td className={`p-3 font-semibold ${low ? "text-red-700" : "text-emerald-700"}`}>
                          {qty} {low ? "(Low)" : ""}
                        </td>
                        <td className="p-3 flex gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              mutate("PATCH", {
                                resource: "inventory",
                                id: p.id,
                                data: { quantity: Math.max(0, qty - 1) },
                              })
                            }
                            className="px-2.5 py-1 border border-[#E5E2DC]"
                          >
                            -1
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              mutate("PATCH", {
                                resource: "inventory",
                                id: p.id,
                                data: { quantity: qty + 5 },
                              })
                            }
                            className="px-2.5 py-1 border border-[#E5E2DC]"
                          >
                            +5
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {tab === "orders" && (
            <div className="space-y-3">
              {data.orders.map((o) => (
                <div key={o.id} className="p-4 border border-[#E5E2DC] flex flex-wrap items-center justify-between gap-4 text-xs">
                  <div>
                    <p className="font-semibold text-sm">{o.orderNumber}</p>
                    <p className="text-[#666666]">
                      {o.user?.email || o.guestEmail} • {o.paymentMethod} ({o.paymentStatus}) •{" "}
                      <strong>{formatINR(o.totalAmount)}</strong>
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <select
                      value={o.paymentStatus}
                      title="Payment status — set to PAID only after matching the UTR in your bank statement"
                      onChange={(e) =>
                        mutate("PATCH", { resource: "order", id: o.id, data: { paymentStatus: e.target.value } })
                      }
                      className="px-3 py-1.5 border border-[#E5E2DC] bg-white"
                    >
                      {["PENDING", "UNDER_REVIEW", "PAID", "FAILED", "REFUNDED"].map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                    <select
                      value={o.status}
                      onChange={(e) =>
                        mutate("PATCH", {
                          resource: "order",
                          id: o.id,
                          data: { status: e.target.value },
                        })
                      }
                      className="px-3 py-1.5 border border-[#E5E2DC] bg-white"
                    >
                      {["PENDING", "CONFIRMED", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED"].map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === "customers" && (
            <div className="border border-[#E5E2DC]">
              <table className="w-full text-xs text-left">
                <thead className="bg-[#FAF8F5] border-b border-[#E5E2DC] uppercase text-[10px]">
                  <tr>
                    <th className="p-3">Name</th>
                    <th className="p-3">Email</th>
                    <th className="p-3">Role</th>
                    <th className="p-3">Orders</th>
                  </tr>
                </thead>
                <tbody>
                  {data.customers.map((c) => (
                    <tr key={c.id} className="border-b border-[#F2EFE9]">
                      <td className="p-3">{c.fullName || "—"}</td>
                      <td className="p-3">{c.email}</td>
                      <td className="p-3">{c.role}</td>
                      <td className="p-3">{c._count.orders}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {tab === "coupons" && (
            <div className="space-y-6">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (await mutate("POST", { resource: "coupon", data: newCoupon })) {
                    setNewCoupon({ code: "", discountType: "PERCENTAGE", discountValue: "10", minOrderAmount: "200" });
                  }
                }}
                className="p-5 border border-[#E5E2DC] bg-[#FAF8F5] grid grid-cols-1 sm:grid-cols-5 gap-3"
              >
                <input
                  required
                  placeholder="Code (e.g. DIWALI15)"
                  value={newCoupon.code}
                  onChange={(e) => setNewCoupon({ ...newCoupon, code: e.target.value })}
                  className="px-3 py-2 text-xs bg-white border border-[#E5E2DC]"
                />
                <select
                  value={newCoupon.discountType}
                  onChange={(e) => setNewCoupon({ ...newCoupon, discountType: e.target.value })}
                  className="px-3 py-2 text-xs bg-white border border-[#E5E2DC]"
                >
                  <option value="PERCENTAGE">Percentage</option>
                  <option value="FIXED">Fixed INR</option>
                </select>
                <input
                  required
                  type="number"
                  placeholder="Value"
                  value={newCoupon.discountValue}
                  onChange={(e) => setNewCoupon({ ...newCoupon, discountValue: e.target.value })}
                  className="px-3 py-2 text-xs bg-white border border-[#E5E2DC]"
                />
                <input
                  type="number"
                  placeholder="Min Order"
                  value={newCoupon.minOrderAmount}
                  onChange={(e) => setNewCoupon({ ...newCoupon, minOrderAmount: e.target.value })}
                  className="px-3 py-2 text-xs bg-white border border-[#E5E2DC]"
                />
                <button type="submit" className="px-4 py-2 bg-[#111111] text-white text-xs uppercase">
                  Create Coupon
                </button>
              </form>

              <div className="space-y-2">
                {data.coupons.map((c) => (
                  <div key={c.id} className="p-4 border border-[#E5E2DC] flex items-center justify-between text-xs">
                    <div>
                      <p className="font-semibold text-sm">{c.code}</p>
                      <p className="text-[#666666]">
                        {c.discountType === "PERCENTAGE" ? `${c.discountValue}%` : formatINR(c.discountValue)} off • Min {formatINR(c.minOrderAmount)} • Used {c.usedCount}×
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          mutate("PATCH", { resource: "coupon", id: c.id, data: { isActive: !c.isActive } })
                        }
                        className="px-3 py-1 border border-[#E5E2DC]"
                      >
                        {c.isActive ? "Active" : "Paused"}
                      </button>
                      <button
                        type="button"
                        onClick={() => mutate("DELETE", undefined, `resource=coupon&id=${c.id}`)}
                        className="text-red-700"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === "banners" && (
            <div className="space-y-6">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (await mutate("POST", { resource: "banner", data: newBanner })) {
                    setNewBanner({
                      placement: "ANNOUNCEMENT",
                      title: "",
                      subtitle: "",
                      imageUrl: "/images/hero-chronograph.jpg",
                      ctaLabel: "Shop Now",
                      ctaHref: "/shop",
                    });
                  }
                }}
                className="p-5 border border-[#E5E2DC] bg-[#FAF8F5] grid grid-cols-1 sm:grid-cols-3 gap-3"
              >
                <select
                  value={newBanner.placement}
                  onChange={(e) => setNewBanner({ ...newBanner, placement: e.target.value })}
                  className="px-3 py-2 text-xs bg-white border border-[#E5E2DC]"
                >
                  <option value="ANNOUNCEMENT">Announcement Bar</option>
                  <option value="HERO">Hero Banner</option>
                  <option value="DISCOVER">Discover Card</option>
                  <option value="SHOP_FEED">Shop the Feed</option>
                </select>
                <input
                  required
                  placeholder="Headline / Announcement Text *"
                  value={newBanner.title}
                  onChange={(e) => setNewBanner({ ...newBanner, title: e.target.value })}
                  className="sm:col-span-2 px-3 py-2 text-xs bg-white border border-[#E5E2DC]"
                />
                <input
                  placeholder="Subtitle"
                  value={newBanner.subtitle}
                  onChange={(e) => setNewBanner({ ...newBanner, subtitle: e.target.value })}
                  className="px-3 py-2 text-xs bg-white border border-[#E5E2DC]"
                />
                <input
                  placeholder="Image path, e.g. /images/my-watch.jpg"
                  value={newBanner.imageUrl}
                  onChange={(e) => setNewBanner({ ...newBanner, imageUrl: e.target.value })}
                  className="px-3 py-2 text-xs bg-white border border-[#E5E2DC]"
                />
                <button type="submit" className="px-4 py-2 bg-[#111111] text-white text-xs uppercase">
                  Add Homepage Banner
                </button>
              </form>

              <div className="space-y-2">
                {data.banners.map((b) => (
                  <div key={b.id} className="p-4 border border-[#E5E2DC] flex items-center justify-between gap-3 text-xs">
                    <div>
                      <span className="text-[10px] uppercase tracking-widest text-[#C5A059] font-semibold">
                        {b.placement}
                      </span>
                      <p className="font-medium text-sm">{b.title}</p>
                    </div>
                    <div className="flex gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          mutate("PATCH", { resource: "banner", id: b.id, data: { isActive: !b.isActive } })
                        }
                        className="px-3 py-1 border border-[#E5E2DC]"
                      >
                        {b.isActive ? "Visible" : "Hidden"}
                      </button>
                      <button
                        type="button"
                        onClick={() => mutate("DELETE", undefined, `resource=banner&id=${b.id}`)}
                        className="text-red-700"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === "blogs" && (
            <div className="space-y-6">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (await mutate("POST", { resource: "blog", data: newBlog })) {
                    setNewBlog({
                      title: "",
                      category: "Watch Guide",
                      excerpt: "",
                      content: "",
                      coverImage: "/images/watchmaker-craft.jpg",
                    });
                  }
                }}
                className="p-5 border border-[#E5E2DC] bg-[#FAF8F5] space-y-3"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    required
                    placeholder="Article Title *"
                    value={newBlog.title}
                    onChange={(e) => setNewBlog({ ...newBlog, title: e.target.value })}
                    className="px-3 py-2 text-xs bg-white border border-[#E5E2DC]"
                  />
                  <input
                    placeholder="Category"
                    value={newBlog.category}
                    onChange={(e) => setNewBlog({ ...newBlog, category: e.target.value })}
                    className="px-3 py-2 text-xs bg-white border border-[#E5E2DC]"
                  />
                </div>
                <input
                  required
                  placeholder="Excerpt *"
                  value={newBlog.excerpt}
                  onChange={(e) => setNewBlog({ ...newBlog, excerpt: e.target.value })}
                  className="w-full px-3 py-2 text-xs bg-white border border-[#E5E2DC]"
                />
                <textarea
                  required
                  rows={3}
                  placeholder="Full Article Content *"
                  value={newBlog.content}
                  onChange={(e) => setNewBlog({ ...newBlog, content: e.target.value })}
                  className="w-full px-3 py-2 text-xs bg-white border border-[#E5E2DC]"
                />
                <button type="submit" className="px-5 py-2 bg-[#111111] text-white text-xs uppercase">
                  Publish Story
                </button>
              </form>

              <div className="space-y-2">
                {data.blogs.map((b) => (
                  <div key={b.id} className="p-4 border border-[#E5E2DC] flex items-center justify-between text-xs">
                    <div>
                      <p className="font-medium text-sm">{b.title}</p>
                      <p className="text-[#666666]">{b.category} • /blog/{b.slug}</p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          mutate("PATCH", { resource: "blog", id: b.id, data: { isPublished: !b.isPublished } })
                        }
                        className="px-3 py-1 border border-[#E5E2DC]"
                      >
                        {b.isPublished ? "Published" : "Draft"}
                      </button>
                      <button
                        type="button"
                        onClick={() => mutate("DELETE", undefined, `resource=blog&id=${b.id}`)}
                        className="text-red-700"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === "stores" && (
            <div className="space-y-6">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (await mutate("POST", { resource: "store", data: newStore })) {
                    setNewStore({ name: "", city: "", state: "", address: "", phone: "" });
                  }
                }}
                className="p-5 border border-[#E5E2DC] bg-[#FAF8F5] grid grid-cols-1 sm:grid-cols-3 gap-3"
              >
                <input
                  required
                  placeholder="Shop Name *"
                  value={newStore.name}
                  onChange={(e) => setNewStore({ ...newStore, name: e.target.value })}
                  className="px-3 py-2 text-xs bg-white border border-[#E5E2DC]"
                />
                <input
                  required
                  placeholder="City *"
                  value={newStore.city}
                  onChange={(e) => setNewStore({ ...newStore, city: e.target.value })}
                  className="px-3 py-2 text-xs bg-white border border-[#E5E2DC]"
                />
                <input
                  required
                  placeholder="State *"
                  value={newStore.state}
                  onChange={(e) => setNewStore({ ...newStore, state: e.target.value })}
                  className="px-3 py-2 text-xs bg-white border border-[#E5E2DC]"
                />
                <input
                  required
                  placeholder="Street Address *"
                  value={newStore.address}
                  onChange={(e) => setNewStore({ ...newStore, address: e.target.value })}
                  className="sm:col-span-2 px-3 py-2 text-xs bg-white border border-[#E5E2DC]"
                />
                <input
                  required
                  placeholder="Phone *"
                  value={newStore.phone}
                  onChange={(e) => setNewStore({ ...newStore, phone: e.target.value })}
                  className="px-3 py-2 text-xs bg-white border border-[#E5E2DC]"
                />
                <button type="submit" className="px-4 py-2 bg-[#111111] text-white text-xs uppercase">
                  Add Showroom
                </button>
              </form>

              <div className="space-y-2">
                {data.stores.map((s) => (
                  <div key={s.id} className="p-4 border border-[#E5E2DC] flex items-center justify-between text-xs">
                    <div>
                      <p className="font-medium text-sm">{s.name}</p>
                      <p className="text-[#666666]">{s.city}, {s.state} • {s.phone}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => mutate("DELETE", undefined, `resource=store&id=${s.id}`)}
                      className="text-red-700"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === "enquiries" && (
            <div className="space-y-3">
              {data.enquiries.length === 0 ? (
                <p className="text-sm text-[#666666]">No service enquiries yet.</p>
              ) : (
                data.enquiries.map((eq) => (
                  <div key={eq.id} className="p-4 border border-[#E5E2DC] flex flex-wrap items-center justify-between gap-4 text-xs">
                    <div>
                      <p className="font-semibold text-sm">
                        {eq.name} — {eq.brand} ({eq.serviceType})
                      </p>
                      <p className="text-[#666666]">{eq.email} • {eq.phone}</p>
                      <p className="mt-1 text-[#333333]">{eq.message}</p>
                    </div>
                    <select
                      value={eq.status}
                      onChange={(e) =>
                        mutate("PATCH", { resource: "enquiry", id: eq.id, data: { status: e.target.value } })
                      }
                      className="px-3 py-1.5 border border-[#E5E2DC] bg-white"
                    >
                      {["NEW", "IN_PROGRESS", "COMPLETED", "CANCELLED"].map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>
                ))
              )}
            </div>
          )}

          {tab === "reviews" && (
            <div className="space-y-3">
              {data.reviews.map((r) => (
                <div key={r.id} className="p-4 border border-[#E5E2DC] flex flex-wrap items-center justify-between gap-4 text-xs">
                  <div className="max-w-xl">
                    <p className="font-semibold text-sm">
                      {r.authorName} ({r.rating}★) — {r.product.name}
                    </p>
                    <p className="text-[#555555] mt-1">{r.comment}</p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        mutate("PATCH", { resource: "review", id: r.id, data: { isApproved: !r.isApproved } })
                      }
                      className={`inline-flex items-center gap-1 px-3 py-1.5 border ${
                        r.isApproved ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-800"
                      }`}
                    >
                      <Check className="w-3.5 h-3.5" />
                      {r.isApproved ? "Approved" : "Approve"}
                    </button>
                    <button
                      type="button"
                      onClick={() => mutate("DELETE", undefined, `resource=review&id=${r.id}`)}
                      className="text-red-700 px-2"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === "newsletter" && (
            <div className="border border-[#E5E2DC]">
              <div className="p-4 bg-[#FAF8F5] border-b border-[#E5E2DC] flex items-center gap-2 text-xs font-semibold uppercase tracking-wider">
                <MessageSquare className="w-4 h-4 text-[#C5A059]" />
                {data.subscribers.length} Newsletter Subscribers
              </div>
              <div className="divide-y divide-[#F2EFE9]">
                {data.subscribers.map((s) => (
                  <div key={s.id} className="p-3.5 flex justify-between text-xs">
                    <span>{s.email}</span>
                    <span className="text-[#777777]">
                      {new Date(s.createdAt).toLocaleDateString("en-IN")}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
