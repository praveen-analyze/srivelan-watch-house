"use client";

import { useCallback, useEffect, useState } from "react";
import {
  BarChart3,
  Calendar,
  Check,
  ChevronDown,
  ChevronUp,
  Home,
  Layers,
  Mail,
  MapPin,
  MessageSquare,
  Package,
  Pencil,
  Percent,
  Phone,
  Plus,
  Search,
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
  X,
} from "lucide-react";
import { formatINR } from "@/lib/format";
import { usePresence } from "@/lib/use-presence";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { ImageUploader } from "@/components/admin/ImageUploader";
import {
  ColorVariantsEditor,
  type ColorVariantDraft,
} from "@/components/admin/ColorVariantsEditor";
import {
  DEFAULT_TECH_SPECS,
  TechnicalSpecsFields,
  type TechnicalSpecsDraft,
} from "@/components/admin/TechnicalSpecsFields";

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
    gender?: string;
    shortSummary?: string | null;
    description?: string;
    seoTitle?: string | null;
    seoDescription?: string | null;
    price: number;
    discountPrice: number | null;
    warranty?: string | null;
    isActive: boolean;
    isTrending: boolean;
    isLuxury: boolean;
    brand: { id: string; name: string };
    category: { id: string; name: string };
    images?: Array<{ id: string; url: string; isPrimary?: boolean }>;
    colorVariants?: Array<{
      id: string;
      colorName: string;
      colorHex: string;
      imageUrl: string;
      stock?: number | null;
    }>;
    specification?: {
      movement?: string | null;
      caliber?: string | null;
      powerReserve?: string | null;
      caseMaterial?: string | null;
      caseDiameter?: string | null;
      caseThickness?: string | null;
      dialColor?: string | null;
      strapMaterial?: string | null;
      strapColor?: string | null;
      claspType?: string | null;
      glassType?: string | null;
      waterResistance?: string | null;
    } | null;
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
    subtotal?: number;
    discountAmount?: number;
    shippingAmount?: number;
    couponCode?: string | null;
    trackingNumber: string | null;
    trackingCourier?: string | null;
    notes?: string | null;
    confirmationEmailSentAt?: string | null;
    createdAt: string;
    guestEmail: string | null;
    shippingAddress?: {
      fullName?: string;
      phone?: string;
      addressLine1?: string;
      addressLine2?: string | null;
      city?: string;
      state?: string;
      postalCode?: string;
      country?: string;
    } | null;
    payment?: {
      method?: string;
      status?: string;
      upiId?: string | null;
      upiRef?: string | null;
      amount?: number;
    } | null;
    items?: Array<{
      id: string;
      productName: string;
      quantity: number;
      totalPrice?: number;
      colorName?: string | null;
      colorHex?: string | null;
    }>;
    user: { id?: string; email: string; fullName: string | null; phone?: string | null } | null;
  }>;
  customers: Array<{
    id: string;
    email: string;
    fullName: string | null;
    phone?: string | null;
    accountPhone?: string | null;
    avatarUrl?: string | null;
    role: string;
    createdAt: string;
    updatedAt?: string;
    totalSpent?: number;
    lastOrderAt?: string | null;
    addresses?: Array<{
      id: string;
      fullName: string;
      phone: string;
      addressLine1: string;
      addressLine2?: string | null;
      city: string;
      state: string;
      postalCode: string;
      country: string;
      isDefault?: boolean;
    }>;
    orders?: Array<{
      id: string;
      orderNumber: string;
      status: string;
      paymentStatus: string;
      paymentMethod: string;
      totalAmount: number;
      createdAt: string;
      shippingAddress?: {
        fullName?: string;
        phone?: string;
        addressLine1?: string;
        addressLine2?: string | null;
        city?: string;
        state?: string;
        postalCode?: string;
        country?: string;
      } | null;
      items?: Array<{
        id: string;
        productName: string;
        quantity: number;
        colorName?: string | null;
      }>;
    }>;
    _count: {
      orders: number;
      addresses?: number;
      wishlist?: number;
      reviews?: number;
      enquiries?: number;
      cartItems?: number;
    };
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
    userId?: string | null;
    authorName: string;
    rating: number;
    comment: string;
    isVerified: boolean;
    isApproved: boolean;
    createdAt?: string;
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
  const { value: noticeShown, closing: noticeClosing } = usePresence(notice, 220);

  // New Product Form + AI Description Generator
  const [prodForm, setProdForm] = useState({
    name: "",
    brandId: "",
    categoryId: "",
    gender: "MEN",
    price: "",
    discountPrice: "",
    stock: "10",
    ...DEFAULT_TECH_SPECS,
    imageUrl: "",
    shortSummary: "",
    description: "",
    seoTitle: "",
    seoDescription: "",
    isTrending: true,
    isLuxury: false,
  });
  const [extraImages, setExtraImages] = useState<string[]>([]);
  const [colorVariants, setColorVariants] = useState<ColorVariantDraft[]>([]);

  // Edit existing product state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState({
    name: "",
    brandId: "",
    categoryId: "",
    gender: "MEN",
    price: "",
    discountPrice: "",
    stock: "0",
    ...DEFAULT_TECH_SPECS,
    imageUrl: "",
    shortSummary: "",
    description: "",
    seoTitle: "",
    seoDescription: "",
    isTrending: false,
    isActive: true,
  });
  const [editExtraImages, setEditExtraImages] = useState<string[]>([]);
  const [editColorVariants, setEditColorVariants] = useState<ColorVariantDraft[]>([]);
  const [aiGenerating, setAiGenerating] = useState(false);

  // Customers search & expanded profile view
  const [customerSearch, setCustomerSearch] = useState("");
  const [expandedCustomerId, setExpandedCustomerId] = useState<string | null>(null);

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
    imageUrl: "",
    ctaLabel: "Shop Now",
    ctaHref: "/shop",
  });
  const [newBlog, setNewBlog] = useState({
    title: "",
    category: "Watch Guide",
    excerpt: "",
    content: "",
    coverImage: "",
  });
  const [newStore, setNewStore] = useState({
    name: "",
    city: "",
    state: "",
    address: "",
    phone: "",
    imageUrl: "",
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
    const resource =
      method === "DELETE"
        ? new URLSearchParams(deleteQuery || "").get("resource")
        : (payload?.resource as string | undefined);
    const label =
      (
        {
          product: "Product",
          category: "Category",
          brand: "Brand",
          coupon: "Coupon",
          banner: "Banner",
          blog: "Blog post",
          store: "Store",
          order: "Order",
          enquiry: "Enquiry",
          review: "Review",
        } as Record<string, string>
      )[resource ?? ""] ?? "Item";
    const verb = method === "POST" ? "added" : method === "DELETE" ? "deleted" : "updated";
    setNotice(typeof json.notice === "string" && json.notice ? json.notice : `${label} ${verb}.`);
    await loadData();
    return true;
  };

  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(null), 2800);
    return () => clearTimeout(t);
  }, [notice]);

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

  const startEditingProduct = (p: AdminOverviewData["products"][number]) => {
    const imgs = (p.images ?? []).map((i) => i.url).filter(Boolean);
    const spec = p.specification;
    setEditingId(p.id);
    setTimeout(
      () =>
        document
          .getElementById("edit-product-form")
          ?.scrollIntoView({ behavior: "smooth", block: "start" }),
      50
    );
    setEditForm({
      name: p.name,
      brandId: p.brand.id,
      categoryId: p.category.id,
      gender: p.gender || "UNISEX",
      price: String(p.price),
      discountPrice: p.discountPrice ? String(p.discountPrice) : "",
      stock: String(p.inventory?.quantity ?? 0),
      movement: spec?.movement || "Quartz",
      caliber: spec?.caliber || "",
      powerReserve: spec?.powerReserve || "",
      caseMaterial: spec?.caseMaterial || "Alloy",
      caseDiameter: spec?.caseDiameter || "40 mm",
      caseThickness: spec?.caseThickness || "",
      dialColor: spec?.dialColor || "Black",
      strapMaterial: spec?.strapMaterial || "Synthetic Leather",
      strapColor: spec?.strapColor || "",
      claspType: spec?.claspType || "",
      glassType: spec?.glassType || "Mineral Glass",
      waterResistance: spec?.waterResistance || "Splash resistant",
      warranty: p.warranty || "Store warranty",
      imageUrl: imgs[0] || "",
      shortSummary: p.shortSummary || "",
      description: p.description || "",
      seoTitle: p.seoTitle || "",
      seoDescription: p.seoDescription || "",
      isTrending: Boolean(p.isTrending),
      isActive: Boolean(p.isActive),
    });
    setEditExtraImages(imgs.slice(1));
    setEditColorVariants(
      (p.colorVariants ?? []).map((v) => ({
        id: v.id,
        colorName: v.colorName,
        colorHex: v.colorHex || "#17140F",
        imageUrl: v.imageUrl,
        stock: v.stock !== null && v.stock !== undefined ? String(v.stock) : "",
      }))
    );
  };

  if (loading) {
    return (
      <div className="p-12 text-center text-sm text-[#5E584F]">
        Loading Sree Velan Admin Console...
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="max-w-xl mx-auto my-12 p-8 border border-[#E7E1D5] bg-[#F6F3EC] text-center space-y-3">
        <h2 className="font-editorial text-2xl">Admin Console Unavailable</h2>
        <p className="text-sm text-[#5E584F]">{error}</p>
      </div>
    );
  }

  return (
    <div className="atelier-container py-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[#E7E1D5] mb-6">
        <div className="flex flex-wrap items-center gap-4">
          <BrandLogo tone="dark" size="sm" />
          <div className="hidden sm:block w-px h-8 bg-[#E7E1D5]" />
          <div>
            <h1 className="font-editorial text-2xl sm:text-3xl font-medium text-[#17140F] leading-tight">
              Store &amp; Content Management
            </h1>
            <p className="text-xs text-[#4F4A42] mt-0.5">
              Catalog, Inventory, Orders &amp; Storefront CMS
            </p>
          </div>
        </div>
        {noticeShown && (
          <div className="fixed top-[max(0.875rem,env(safe-area-inset-top))] right-4 z-[140] pointer-events-none">
            <button
              type="button"
              role="status"
              data-closing={noticeClosing}
              onClick={() => setNotice(null)}
              className={`m-toast pointer-events-auto inline-flex items-center gap-2.5 max-w-sm rounded-full px-4 py-2.5 shadow-[0_12px_32px_rgba(17,16,14,0.2)] text-[13px] font-medium text-white backdrop-blur-md border border-white/12 ${
                /^error/i.test(noticeShown) ? "bg-red-700/95" : "bg-[#11100E]/92"
              }`}
            >
              {!/^error/i.test(noticeShown) && (
                <span
                  aria-hidden="true"
                  className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0"
                >
                  <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
                </span>
              )}
              <span>{noticeShown}</span>
            </button>
          </div>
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
                    ? "bg-[#17140F] text-white border-[#17140F]"
                    : "bg-[#F6F3EC] text-[#333333] border-[#E7E1D5] hover:border-[#D9361A]"
                }`}
              >
                <Icon className="w-4 h-4 text-[#D9361A]" />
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
                  <div key={kpi.label} className="p-5 border border-[#E7E1D5] bg-[#F6F3EC]">
                    <p className="text-[10px] uppercase tracking-[0.18em] text-[#6E685F]">
                      {kpi.label}
                    </p>
                    <p className="font-editorial text-3xl font-semibold text-[#17140F] mt-2">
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
                  const imageUrls = [prodForm.imageUrl, ...extraImages]
                    .map((u) => u.trim())
                    .filter(Boolean);
                  const ok = await mutate("POST", {
                    resource: "product",
                    data: {
                      ...prodForm,
                      imageUrls,
                      colorVariants: colorVariants.map((v) => ({
                        id: v.id,
                        colorName: v.colorName,
                        colorHex: v.colorHex,
                        imageUrl: v.imageUrl,
                        stock: v.stock === "" ? null : Number(v.stock),
                      })),
                    },
                  });
                  if (ok) {
                    setProdForm((prev) => ({
                      ...prev,
                      name: "",
                      price: "",
                      discountPrice: "",
                      imageUrl: "",
                      shortSummary: "",
                      description: "",
                      seoTitle: "",
                      seoDescription: "",
                    }));
                    setExtraImages([]);
                    setColorVariants([]);
                  }
                }}
                className="p-6 border border-[#E7E1D5] bg-[#F6F3EC] space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="font-editorial text-2xl font-medium">
                    Add New Watch
                  </h2>
                  <button
                    type="button"
                    disabled={aiGenerating}
                    onClick={handleGenerateAiCopy}
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#17140F] text-[#D9361A] text-xs uppercase tracking-wider"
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
                    className="sm:col-span-2 px-3 py-2 text-xs bg-white border border-[#E7E1D5]"
                  />
                  <select
                    value={prodForm.brandId}
                    onChange={(e) => setProdForm({ ...prodForm, brandId: e.target.value })}
                    className="px-3 py-2 text-xs bg-white border border-[#E7E1D5]"
                  >
                    {data.brands.map((b) => (
                      <option key={b.id} value={b.id}>{b.name}</option>
                    ))}
                  </select>
                  <select
                    value={prodForm.categoryId}
                    onChange={(e) => setProdForm({ ...prodForm, categoryId: e.target.value })}
                    className="px-3 py-2 text-xs bg-white border border-[#E7E1D5]"
                  >
                    {data.categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                  <select
                    value={prodForm.gender}
                    onChange={(e) => setProdForm({ ...prodForm, gender: e.target.value })}
                    className="px-3 py-2 text-xs bg-white border border-[#E7E1D5]"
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
                    className="px-3 py-2 text-xs bg-white border border-[#E7E1D5]"
                  />
                  <input
                    type="number"
                    placeholder="Offer Price (Optional)"
                    value={prodForm.discountPrice}
                    onChange={(e) => setProdForm({ ...prodForm, discountPrice: e.target.value })}
                    className="px-3 py-2 text-xs bg-white border border-[#E7E1D5]"
                  />
                  <input
                    type="number"
                    placeholder="Initial Stock"
                    value={prodForm.stock}
                    onChange={(e) => setProdForm({ ...prodForm, stock: e.target.value })}
                    className="px-3 py-2 text-xs bg-white border border-[#E7E1D5]"
                  />
                </div>

                {/* Primary & Extra Gallery Images from Local Device */}
                <div className="space-y-3">
                  <ImageUploader
                    label="Main Watch Photo (Upload from Local Device)"
                    value={prodForm.imageUrl}
                    onChange={(url) => setProdForm({ ...prodForm, imageUrl: url })}
                  />

                  {extraImages.map((imgUrl, idx) => (
                    <div key={idx} className="flex items-end gap-2">
                      <div className="flex-1">
                        <ImageUploader
                          label={`Extra Photo ${idx + 2}`}
                          value={imgUrl}
                          onChange={(url) =>
                            setExtraImages((prev) =>
                              prev.map((item, i) => (i === idx ? url : item))
                            )
                          }
                          compact
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setExtraImages((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="mb-1 p-2 border border-[#E7E1D5] bg-white text-red-700 hover:border-red-300"
                        title="Remove extra photo"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}

                  <button
                    type="button"
                    onClick={() => setExtraImages((prev) => [...prev, ""])}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#CCCCCC] bg-white text-[11px] font-medium uppercase tracking-wider hover:border-[#17140F]"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Another Angle Photo
                  </button>
                </div>

                {/* Same Watch Different Colour Options */}
                <ColorVariantsEditor
                  variants={colorVariants}
                  onChange={setColorVariants}
                />

                {/* Technical Specifications */}
                <TechnicalSpecsFields
                  values={prodForm}
                  onChange={(patch: Partial<TechnicalSpecsDraft>) =>
                    setProdForm((prev) => ({ ...prev, ...patch }))
                  }
                  defaultOpen
                />

                <input
                  placeholder="Short Summary"
                  value={prodForm.shortSummary}
                  onChange={(e) => setProdForm({ ...prodForm, shortSummary: e.target.value })}
                  className="w-full px-3 py-2 text-xs bg-white border border-[#E7E1D5]"
                />
                <textarea
                  required
                  rows={3}
                  placeholder="Full Description (Review AI draft before publishing) *"
                  value={prodForm.description}
                  onChange={(e) => setProdForm({ ...prodForm, description: e.target.value })}
                  className="w-full px-3 py-2 text-xs bg-white border border-[#E7E1D5]"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    placeholder="SEO Title"
                    value={prodForm.seoTitle}
                    onChange={(e) => setProdForm({ ...prodForm, seoTitle: e.target.value })}
                    className="px-3 py-2 text-xs bg-white border border-[#E7E1D5]"
                  />
                  <input
                    placeholder="SEO Meta Description"
                    value={prodForm.seoDescription}
                    onChange={(e) => setProdForm({ ...prodForm, seoDescription: e.target.value })}
                    className="px-3 py-2 text-xs bg-white border border-[#E7E1D5]"
                  />
                </div>

                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#17140F] text-white text-xs uppercase tracking-widest"
                >
                  <Plus className="w-4 h-4 text-[#D9361A]" />
                  Approve &amp; Publish Watch
                </button>
              </form>

              {editingId && (
                <form
                  id="edit-product-form"
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const imageUrls = [editForm.imageUrl, ...editExtraImages]
                      .map((u) => u.trim())
                      .filter(Boolean);
                    const ok = await mutate("PATCH", {
                      resource: "product",
                      id: editingId,
                      data: {
                        ...editForm,
                        imageUrls,
                        colorVariants: editColorVariants.map((v) => ({
                          id: v.id,
                          colorName: v.colorName,
                          colorHex: v.colorHex,
                          imageUrl: v.imageUrl,
                          stock: v.stock === "" ? null : Number(v.stock),
                        })),
                      },
                    });
                    if (ok) setEditingId(null);
                  }}
                  className="p-6 border-2 border-[#D9361A] bg-[#FFFDF8] space-y-4"
                >
                  <div className="flex items-center justify-between gap-3">
                    <h2 className="font-editorial text-2xl font-medium">
                      Edit Watch &amp; Colours
                    </h2>
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 border border-[#E7E1D5] bg-white text-xs"
                    >
                      <X className="w-3.5 h-3.5" />
                      Close
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input
                      required
                      placeholder="Watch Name *"
                      value={editForm.name}
                      onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                      className="sm:col-span-2 px-3 py-2 text-xs bg-white border border-[#E7E1D5]"
                    />
                    <select
                      value={editForm.brandId}
                      onChange={(e) => setEditForm({ ...editForm, brandId: e.target.value })}
                      className="px-3 py-2 text-xs bg-white border border-[#E7E1D5]"
                    >
                      {data.brands.map((b) => (
                        <option key={b.id} value={b.id}>{b.name}</option>
                      ))}
                    </select>
                    <select
                      value={editForm.categoryId}
                      onChange={(e) => setEditForm({ ...editForm, categoryId: e.target.value })}
                      className="px-3 py-2 text-xs bg-white border border-[#E7E1D5]"
                    >
                      {data.categories.map((c) => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                    <select
                      value={editForm.gender}
                      onChange={(e) => setEditForm({ ...editForm, gender: e.target.value })}
                      className="px-3 py-2 text-xs bg-white border border-[#E7E1D5]"
                    >
                      <option value="MEN">Men</option>
                      <option value="WOMEN">Women</option>
                      <option value="UNISEX">Unisex</option>
                    </select>
                    <input
                      required
                      type="number"
                      placeholder="MRP (INR) *"
                      value={editForm.price}
                      onChange={(e) => setEditForm({ ...editForm, price: e.target.value })}
                      className="px-3 py-2 text-xs bg-white border border-[#E7E1D5]"
                    />
                    <input
                      type="number"
                      placeholder="Offer Price (Optional)"
                      value={editForm.discountPrice}
                      onChange={(e) => setEditForm({ ...editForm, discountPrice: e.target.value })}
                      className="px-3 py-2 text-xs bg-white border border-[#E7E1D5]"
                    />
                    <input
                      type="number"
                      placeholder="Stock"
                      value={editForm.stock}
                      onChange={(e) => setEditForm({ ...editForm, stock: e.target.value })}
                      className="px-3 py-2 text-xs bg-white border border-[#E7E1D5]"
                    />
                  </div>

                  <ImageUploader
                    label="Main Watch Photo (Upload from Local Device)"
                    value={editForm.imageUrl}
                    onChange={(url) => setEditForm({ ...editForm, imageUrl: url })}
                  />

                  {editExtraImages.map((imgUrl, idx) => (
                    <div key={idx} className="flex items-end gap-2">
                      <div className="flex-1">
                        <ImageUploader
                          label={`Extra Photo ${idx + 2}`}
                          value={imgUrl}
                          onChange={(url) =>
                            setEditExtraImages((prev) =>
                              prev.map((item, i) => (i === idx ? url : item))
                            )
                          }
                          compact
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setEditExtraImages((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="mb-1 p-2 border border-[#E7E1D5] bg-white text-red-700 hover:border-red-300"
                        title="Remove extra photo"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}

                  <button
                    type="button"
                    onClick={() => setEditExtraImages((prev) => [...prev, ""])}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#CCCCCC] bg-white text-[11px] font-medium uppercase tracking-wider hover:border-[#17140F]"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Another Angle Photo
                  </button>

                  <ColorVariantsEditor
                    variants={editColorVariants}
                    onChange={setEditColorVariants}
                  />

                  <TechnicalSpecsFields
                    values={editForm}
                    onChange={(patch: Partial<TechnicalSpecsDraft>) =>
                      setEditForm((prev) => ({ ...prev, ...patch }))
                    }
                    defaultOpen
                  />

                  <input
                    placeholder="Short Summary"
                    value={editForm.shortSummary}
                    onChange={(e) => setEditForm({ ...editForm, shortSummary: e.target.value })}
                    className="w-full px-3 py-2 text-xs bg-white border border-[#E7E1D5]"
                  />
                  <textarea
                    required
                    rows={3}
                    placeholder="Full Description *"
                    value={editForm.description}
                    onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                    className="w-full px-3 py-2 text-xs bg-white border border-[#E7E1D5]"
                  />

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="submit"
                      className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#17140F] text-white text-xs uppercase tracking-widest"
                    >
                      <Check className="w-4 h-4 text-[#D9361A]" />
                      Save Watch Changes
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className="px-5 py-2.5 border border-[#E7E1D5] bg-white text-xs uppercase tracking-widest"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}

              <div className="border border-[#E7E1D5] overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-[#F6F3EC] border-b border-[#E7E1D5] uppercase tracking-wider text-[10px]">
                    <tr>
                      <th className="p-3">Watch</th>
                      <th className="p-3">Colours</th>
                      <th className="p-3">Brand</th>
                      <th className="p-3">Price</th>
                      <th className="p-3">Flags</th>
                      <th className="p-3">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.products.map((p) => {
                      const thumb = p.images?.[0]?.url || "/images/watch-steel-blue.jpg";
                      const variants = p.colorVariants ?? [];
                      return (
                        <tr key={p.id} className="border-b border-[#EEE9DF]">
                          <td className="p-3 font-medium">
                            <div className="flex items-center gap-2.5">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={thumb}
                                alt={p.name}
                                className="w-10 h-10 object-cover border border-[#E7E1D5] bg-[#F1EDE3] shrink-0"
                              />
                              <span>{p.name}</span>
                            </div>
                          </td>
                          <td className="p-3">
                            {variants.length > 0 ? (
                              <div className="flex items-center gap-1 flex-wrap">
                                {variants.map((v) => (
                                  <span
                                    key={v.id}
                                    title={v.colorName}
                                    className="w-3.5 h-3.5 rounded-full border border-black/25 inline-block"
                                    style={{ backgroundColor: v.colorHex }}
                                  />
                                ))}
                                <span className="text-[10px] text-[#5E584F] ml-1">
                                  ({variants.length})
                                </span>
                              </div>
                            ) : (
                              <span className="text-[10px] text-[#999999]">Standard</span>
                            )}
                          </td>
                          <td className="p-3">{p.brand.name}</td>
                          <td className="p-3">{formatINR(p.discountPrice ?? p.price)}</td>
                          <td className="p-3 space-x-1 whitespace-nowrap">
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
                                p.isTrending ? "bg-[#17140F] text-[#D9361A]" : "bg-white"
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
                            <div className="flex items-center gap-2.5">
                              <button
                                type="button"
                                onClick={() => startEditingProduct(p)}
                                title="Edit watch & add colours"
                                className="inline-flex items-center gap-1 px-2 py-1 border border-[#17140F] text-[#17140F] hover:bg-[#17140F] hover:text-[#D9361A]"
                              >
                                <Pencil className="w-4 h-4" />
                                <span className="text-[10px] uppercase tracking-wider">Edit</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => mutate("DELETE", undefined, `resource=product&id=${p.id}`)}
                                title="Delete watch"
                                className="text-red-700 hover:underline"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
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
                className="p-5 border border-[#E7E1D5] bg-[#F6F3EC] flex flex-wrap gap-3"
              >
                <input
                  required
                  placeholder="Category Name"
                  value={newCat.name}
                  onChange={(e) => setNewCat({ ...newCat, name: e.target.value })}
                  className="px-3 py-2 text-xs bg-white border border-[#E7E1D5]"
                />
                <input
                  placeholder="Description"
                  value={newCat.description}
                  onChange={(e) => setNewCat({ ...newCat, description: e.target.value })}
                  className="flex-1 px-3 py-2 text-xs bg-white border border-[#E7E1D5]"
                />
                <button type="submit" className="px-5 py-2 bg-[#17140F] text-white text-xs uppercase">
                  Add Category
                </button>
              </form>

              <div className="space-y-2">
                {data.categories.map((c) => (
                  <div key={c.id} className="p-4 border border-[#E7E1D5] flex items-center justify-between text-sm">
                    <div>
                      <p className="font-medium">{c.name}</p>
                      <p className="text-xs text-[#5E584F]">{c.description}</p>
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
                className="p-5 border border-[#E7E1D5] bg-[#F6F3EC] grid grid-cols-1 sm:grid-cols-4 gap-3"
              >
                <input
                  required
                  placeholder="Brand Name"
                  value={newBrand.name}
                  onChange={(e) => setNewBrand({ ...newBrand, name: e.target.value })}
                  className="px-3 py-2 text-xs bg-white border border-[#E7E1D5]"
                />
                <input
                  placeholder="Country"
                  value={newBrand.country}
                  onChange={(e) => setNewBrand({ ...newBrand, country: e.target.value })}
                  className="px-3 py-2 text-xs bg-white border border-[#E7E1D5]"
                />
                <input
                  placeholder="Description"
                  value={newBrand.description}
                  onChange={(e) => setNewBrand({ ...newBrand, description: e.target.value })}
                  className="px-3 py-2 text-xs bg-white border border-[#E7E1D5]"
                />
                <button type="submit" className="px-4 py-2 bg-[#17140F] text-white text-xs uppercase">
                  Add Brand
                </button>
              </form>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {data.brands.map((b) => (
                  <div key={b.id} className="p-4 border border-[#E7E1D5] flex items-center justify-between">
                    <div>
                      <p className="font-medium text-sm">{b.name}</p>
                      <p className="text-xs text-[#5E584F]">{b.country}</p>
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
                        className="text-[11px] px-2.5 py-1 border border-[#E7E1D5]"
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
            <div className="border border-[#E7E1D5]">
              <table className="w-full text-xs text-left">
                <thead className="bg-[#F6F3EC] border-b border-[#E7E1D5] uppercase text-[10px]">
                  <tr>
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
                      <tr key={p.id} className="border-b border-[#EEE9DF]">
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
                            className="px-2.5 py-1 border border-[#E7E1D5]"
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
                            className="px-2.5 py-1 border border-[#E7E1D5]"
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
              {data.orders.length === 0 ? (
                <p className="text-sm text-[#5E584F]">No orders placed yet.</p>
              ) : (
                data.orders.map((o) => {
                  const addr = o.shippingAddress;
                  const buyerName = addr?.fullName || o.user?.fullName || "Guest Customer";
                  const buyerEmail = o.user?.email || o.guestEmail || "—";
                  const buyerPhone = addr?.phone || o.user?.phone || "—";
                  const addressLine = addr
                    ? [
                        addr.addressLine1,
                        addr.addressLine2,
                        [addr.city, addr.state].filter(Boolean).join(", "),
                        addr.postalCode,
                        addr.country,
                      ]
                        .filter(Boolean)
                        .join(", ")
                    : null;

                  return (
                    <div
                      key={o.id}
                      className="p-4 border border-[#E7E1D5] bg-white space-y-3 text-xs"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="font-semibold text-sm text-[#17140F]">{o.orderNumber}</p>
                            <span className="text-[10px] px-2 py-0.5 bg-[#F6F3EC] border border-[#E7E1D5] text-[#4F4A42]">
                              {new Date(o.createdAt).toLocaleString("en-IN", {
                                dateStyle: "medium",
                                timeStyle: "short",
                              })}
                            </span>
                            {o.confirmationEmailSentAt && (
                              <span
                                title={`Order confirmation email sent on ${new Date(o.confirmationEmailSentAt).toLocaleString("en-IN")}`}
                                className="text-[10px] px-2 py-0.5 bg-emerald-50 border border-emerald-200 text-emerald-700 font-medium"
                              >
                                Email sent
                              </span>
                            )}
                          </div>
                          <p className="text-[#444444]">
                            <strong>{buyerName}</strong> • {buyerEmail} •{" "}
                            <span className="inline-flex items-center gap-1">
                              <Phone className="w-3 h-3 text-[#7D776D]" />
                              {buyerPhone}
                            </span>
                          </p>
                          <p className="text-[#5E584F]">
                            {o.paymentMethod} ({o.paymentStatus}) •{" "}
                            <strong className="text-[#17140F]">{formatINR(o.totalAmount)}</strong>
                            {(o.subtotal !== undefined || o.shippingAmount !== undefined || o.discountAmount) ? (
                              <span className="text-[11px] text-[#6E685F]">
                                {" "}
                                (Subtotal {formatINR(o.subtotal ?? o.totalAmount)}
                                {o.discountAmount ? ` − Discount ${formatINR(o.discountAmount)}` : ""}
                                {o.couponCode ? ` [${o.couponCode}]` : ""}
                                {o.shippingAmount ? ` + Shipping ${formatINR(o.shippingAmount)}` : ""})
                              </span>
                            ) : null}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <select
                            value={o.paymentStatus}
                            title="Payment status — set to PAID only after matching the UTR in your bank statement"
                            onChange={(e) =>
                              mutate("PATCH", {
                                resource: "order",
                                id: o.id,
                                data: { paymentStatus: e.target.value },
                              })
                            }
                            className="px-3 py-1.5 border border-[#E7E1D5] bg-white"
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
                            className="px-3 py-1.5 border border-[#E7E1D5] bg-white"
                          >
                            {["PENDING", "CONFIRMED", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED"].map((s) => (
                              <option key={s} value={s}>{s}</option>
                            ))}
                          </select>
                        </div>
                      </div>

                      {o.items && o.items.length > 0 && (
                        <div className="px-3 py-2 bg-[#FAF8F3] border border-[#EEE9DF] text-[11px] text-[#333333]">
                          <span className="font-semibold uppercase tracking-wider text-[10px] text-[#5E584F] mr-2">
                            Items:
                          </span>
                          {o.items
                            .map((it) =>
                              it.colorName
                                ? `${it.productName} (${it.colorName}) × ${it.quantity}`
                                : `${it.productName} × ${it.quantity}`
                            )
                            .join(" • ")}
                        </div>
                      )}

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-[11px] text-[#4F4A42]">
                        {addressLine && (
                          <p className="flex items-start gap-1.5">
                            <MapPin className="w-3.5 h-3.5 text-[#D9361A] shrink-0 mt-0.5" />
                            <span>
                              <strong className="text-[#222222]">Shipping:</strong> {addressLine}
                            </span>
                          </p>
                        )}
                        {(o.payment?.upiRef || o.payment?.upiId || o.notes) && (
                          <p className="break-words">
                            <strong className="text-[#222222]">Payment Details:</strong>{" "}
                            {o.payment?.upiId ? `UPI: ${o.payment.upiId}` : ""}
                            {o.payment?.upiRef ? ` • UTR: ${o.payment.upiRef}` : ""}
                            {o.notes ? ` • ${o.notes}` : ""}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}

          {tab === "customers" && (() => {
            const q = customerSearch.trim().toLowerCase();
            const filteredCustomers = data.customers.filter((c) => {
              if (!q) return true;
              const matchAddr = (c.addresses ?? []).some((a) =>
                `${a.fullName} ${a.phone} ${a.city} ${a.state} ${a.postalCode}`
                  .toLowerCase()
                  .includes(q)
              );
              return (
                (c.fullName ?? "").toLowerCase().includes(q) ||
                c.email.toLowerCase().includes(q) ||
                (c.phone ?? "").toLowerCase().includes(q) ||
                c.role.toLowerCase().includes(q) ||
                matchAddr
              );
            });

            return (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="relative flex-1 min-w-[220px] max-w-md">
                    <Search className="w-4 h-4 text-[#7D776D] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={customerSearch}
                      onChange={(e) => setCustomerSearch(e.target.value)}
                      placeholder="Search by name, email, phone, city, or PIN..."
                      className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-[#E7E1D5] outline-none focus:border-[#17140F]"
                    />
                  </div>
                  <p className="text-[11px] text-[#5E584F]">
                    Showing <strong className="text-[#17140F]">{filteredCustomers.length}</strong> of{" "}
                    {data.customers.length} users
                  </p>
                </div>

                {filteredCustomers.length === 0 ? (
                  <p className="text-sm text-[#5E584F] p-6 border border-[#E7E1D5] bg-[#F6F3EC]">
                    No users match your search.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {filteredCustomers.map((c) => {
                      const isExpanded = expandedCustomerId === c.id;
                      const addresses = c.addresses ?? [];
                      const userOrders = c.orders ?? [];
                      const userEnquiries = data.enquiries.filter(
                        (eq) => eq.email.toLowerCase() === c.email.toLowerCase()
                      );
                      const userReviews = data.reviews.filter(
                        (r) => r.userId && r.userId === c.id
                      );
                      const initials = (c.fullName || c.email || "U")
                        .split(/\s+/)
                        .map((part) => part[0])
                        .join("")
                        .slice(0, 2)
                        .toUpperCase();

                      return (
                        <div
                          key={c.id}
                          className={`border bg-white transition-colors ${
                            isExpanded ? "border-[#D9361A]" : "border-[#E7E1D5]"
                          }`}
                        >
                          {/* Summary Row */}
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedCustomerId(isExpanded ? null : c.id)
                            }
                            className="w-full p-4 flex flex-wrap items-center justify-between gap-4 text-left hover:bg-[#FAF8F3] transition-colors"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <div className="w-10 h-10 bg-[#17140F] text-[#D9361A] flex items-center justify-center text-xs font-semibold shrink-0 overflow-hidden">
                                {c.avatarUrl ? (
                                  /* eslint-disable-next-line @next/next/no-img-element */
                                  <img
                                    src={c.avatarUrl}
                                    alt={c.fullName || c.email}
                                    className="w-full h-full object-cover"
                                  />
                                ) : (
                                  initials
                                )}
                              </div>
                              <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                  <p className="font-semibold text-sm text-[#17140F] truncate">
                                    {c.fullName || "Unnamed User"}
                                  </p>
                                  <span
                                    className={`px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider border ${
                                      c.role === "ADMIN"
                                        ? "bg-[#17140F] text-[#D9361A] border-[#17140F]"
                                        : "bg-[#F6F3EC] text-[#444444] border-[#E7E1D5]"
                                    }`}
                                  >
                                    {c.role}
                                  </span>
                                </div>
                                <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-[#5E584F] mt-0.5">
                                  <span className="inline-flex items-center gap-1 truncate">
                                    <Mail className="w-3 h-3" />
                                    {c.email}
                                  </span>
                                  {c.phone && (
                                    <span className="inline-flex items-center gap-1">
                                      <Phone className="w-3 h-3" />
                                      {c.phone}
                                    </span>
                                  )}
                                  <span className="inline-flex items-center gap-1">
                                    <Calendar className="w-3 h-3" />
                                    Joined {new Date(c.createdAt).toLocaleDateString("en-IN")}
                                  </span>
                                </div>
                              </div>
                            </div>

                            <div className="flex items-center gap-5 text-xs shrink-0">
                              <div className="text-right">
                                <p className="font-semibold text-[#17140F]">
                                  {c._count.orders} order{c._count.orders === 1 ? "" : "s"}
                                </p>
                                <p className="text-[11px] text-[#5E584F]">
                                  Spent {formatINR(c.totalSpent ?? 0)}
                                </p>
                              </div>
                              <div className="text-right hidden sm:block">
                                <p className="font-medium text-[#17140F]">
                                  {addresses.length} addr{addresses.length === 1 ? "" : "s"}
                                </p>
                                <p className="text-[11px] text-[#5E584F]">
                                  {c._count.wishlist ?? 0} saved • {c._count.reviews ?? 0} rev
                                </p>
                              </div>
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 border border-[#E7E1D5] text-[10px] font-semibold uppercase tracking-wider text-[#333333]">
                                {isExpanded ? (
                                  <>
                                    Hide <ChevronUp className="w-3.5 h-3.5" />
                                  </>
                                ) : (
                                  <>
                                    All Info <ChevronDown className="w-3.5 h-3.5" />
                                  </>
                                )}
                              </span>
                            </div>
                          </button>

                          {/* Expanded Full User Info Panel */}
                          {isExpanded && (
                            <div className="p-4 sm:p-5 border-t border-[#EEE9DF] bg-[#FAF8F3] space-y-5 text-xs">
                              {/* Quick Metrics */}
                              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
                                {[
                                  { label: "Orders", val: c._count.orders },
                                  { label: "Total Spent", val: formatINR(c.totalSpent ?? 0) },
                                  { label: "Addresses", val: addresses.length },
                                  { label: "Wishlist", val: c._count.wishlist ?? 0 },
                                  { label: "Cart Items", val: c._count.cartItems ?? 0 },
                                  { label: "Reviews", val: c._count.reviews ?? 0 },
                                ].map((m) => (
                                  <div key={m.label} className="p-3 bg-white border border-[#E7E1D5]">
                                    <p className="text-[10px] uppercase tracking-wider text-[#6E685F]">
                                      {m.label}
                                    </p>
                                    <p className="font-semibold text-sm text-[#17140F] mt-0.5">
                                      {m.val}
                                    </p>
                                  </div>
                                ))}
                              </div>

                              {/* Profile Info Grid */}
                              <div className="bg-white border border-[#E7E1D5] p-4 space-y-2">
                                <h4 className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#4F4A42]">
                                  Account Information
                                </h4>
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
                                  <div>
                                    <span className="text-[#6E685F] block text-[10px] uppercase">Full Name</span>
                                    <span className="font-medium text-[#17140F]">{c.fullName || "—"}</span>
                                  </div>
                                  <div>
                                    <span className="text-[#6E685F] block text-[10px] uppercase">Email</span>
                                    <span className="font-medium text-[#17140F] break-all">{c.email}</span>
                                  </div>
                                  <div>
                                    <span className="text-[#6E685F] block text-[10px] uppercase">Phone</span>
                                    <span className="font-medium text-[#17140F]">
                                      {c.phone || "—"}
                                      {!c.accountPhone && c.phone && (
                                        <span className="text-[10px] text-[#7D776D] ml-1">(from address/order)</span>
                                      )}
                                    </span>
                                  </div>
                                  <div>
                                    <span className="text-[#6E685F] block text-[10px] uppercase">Role</span>
                                    <span className="font-medium text-[#17140F]">{c.role}</span>
                                  </div>
                                  <div>
                                    <span className="text-[#6E685F] block text-[10px] uppercase">Joined On</span>
                                    <span className="font-medium text-[#17140F]">
                                      {new Date(c.createdAt).toLocaleString("en-IN", {
                                        dateStyle: "medium",
                                        timeStyle: "short",
                                      })}
                                    </span>
                                  </div>
                                  <div>
                                    <span className="text-[#6E685F] block text-[10px] uppercase">Last Order</span>
                                    <span className="font-medium text-[#17140F]">
                                      {c.lastOrderAt
                                        ? new Date(c.lastOrderAt).toLocaleDateString("en-IN", {
                                            dateStyle: "medium",
                                          })
                                        : "No orders yet"}
                                    </span>
                                  </div>
                                  <div className="sm:col-span-2 lg:col-span-3">
                                    <span className="text-[#6E685F] block text-[10px] uppercase">User ID</span>
                                    <span className="font-mono text-[11px] text-[#444444] break-all">{c.id}</span>
                                  </div>
                                </div>
                              </div>

                              {/* Saved Addresses */}
                              <div className="bg-white border border-[#E7E1D5] p-4 space-y-2.5">
                                <h4 className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#4F4A42] flex items-center gap-1.5">
                                  <Home className="w-3.5 h-3.5 text-[#D9361A]" />
                                  Saved Addresses ({addresses.length})
                                </h4>
                                {addresses.length === 0 ? (
                                  <p className="text-[#6E685F]">No saved addresses on file.</p>
                                ) : (
                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                    {addresses.map((addr) => (
                                      <div
                                        key={addr.id}
                                        className="p-3 bg-[#FAF8F3] border border-[#E7E1D5] space-y-0.5"
                                      >
                                        <div className="flex items-center justify-between gap-2">
                                          <span className="font-semibold text-[#17140F]">{addr.fullName}</span>
                                          {addr.isDefault && (
                                            <span className="text-[9px] uppercase tracking-wider px-1.5 py-0.5 bg-[#17140F] text-[#D9361A]">
                                              Default
                                            </span>
                                          )}
                                        </div>
                                        <p className="text-[#444444]">
                                          {addr.addressLine1}
                                          {addr.addressLine2 ? `, ${addr.addressLine2}` : ""}
                                        </p>
                                        <p className="text-[#444444]">
                                          {addr.city}, {addr.state} — {addr.postalCode}, {addr.country}
                                        </p>
                                        <p className="text-[#5E584F] inline-flex items-center gap-1 pt-0.5">
                                          <Phone className="w-3 h-3" />
                                          {addr.phone}
                                        </p>
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </div>

                              {/* User Order History */}
                              <div className="bg-white border border-[#E7E1D5] p-4 space-y-2.5">
                                <h4 className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#4F4A42] flex items-center gap-1.5">
                                  <ShoppingCart className="w-3.5 h-3.5 text-[#D9361A]" />
                                  Order History ({userOrders.length})
                                </h4>
                                {userOrders.length === 0 ? (
                                  <p className="text-[#6E685F]">No orders placed by this user yet.</p>
                                ) : (
                                  <div className="space-y-2">
                                    {userOrders.map((ord) => (
                                      <div
                                        key={ord.id}
                                        className="p-3 bg-[#FAF8F3] border border-[#E7E1D5] flex flex-wrap items-start justify-between gap-3"
                                      >
                                        <div className="space-y-0.5">
                                          <p className="font-semibold text-[#17140F]">
                                            {ord.orderNumber}{" "}
                                            <span className="font-normal text-[#6E685F]">
                                              • {new Date(ord.createdAt).toLocaleDateString("en-IN")}
                                            </span>
                                          </p>
                                          {ord.items && ord.items.length > 0 && (
                                            <p className="text-[11px] text-[#444444]">
                                              {ord.items
                                                .map((it) =>
                                                  it.colorName
                                                    ? `${it.productName} (${it.colorName}) × ${it.quantity}`
                                                    : `${it.productName} × ${it.quantity}`
                                                )
                                                .join(", ")}
                                            </p>
                                          )}
                                          {ord.shippingAddress && (
                                            <p className="text-[11px] text-[#5E584F]">
                                              Ship to: {ord.shippingAddress.city}, {ord.shippingAddress.state}{" "}
                                              {ord.shippingAddress.postalCode} • {ord.shippingAddress.phone}
                                            </p>
                                          )}
                                        </div>
                                        <div className="text-right space-y-0.5 shrink-0">
                                          <p className="font-semibold text-[#17140F]">
                                            {formatINR(ord.totalAmount)}
                                          </p>
                                          <p className="text-[10px] uppercase tracking-wider text-[#4F4A42]">
                                            {ord.status} • {ord.paymentStatus}
                                          </p>
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </div>

                              {/* User Reviews & Enquiries (if any) */}
                              {(userReviews.length > 0 || userEnquiries.length > 0) && (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                  {userReviews.length > 0 && (
                                    <div className="bg-white border border-[#E7E1D5] p-4 space-y-2">
                                      <h4 className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#4F4A42] flex items-center gap-1.5">
                                        <Star className="w-3.5 h-3.5 text-[#D9361A]" />
                                        Reviews ({userReviews.length})
                                      </h4>
                                      <div className="space-y-2">
                                        {userReviews.map((rev) => (
                                          <div key={rev.id} className="p-2.5 bg-[#FAF8F3] border border-[#EEE9DF]">
                                            <p className="font-semibold text-[#17140F]">
                                              {rev.rating}★ — {rev.product.name}
                                            </p>
                                            <p className="text-[#4F4A42] mt-0.5">{rev.comment}</p>
                                          </div>
                                        ))}
                                      </div>
                                    </div>
                                  )}
                                  {userEnquiries.length > 0 && (
                                    <div className="bg-white border border-[#E7E1D5] p-4 space-y-2">
                                      <h4 className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#4F4A42] flex items-center gap-1.5">
                                        <Wrench className="w-3.5 h-3.5 text-[#D9361A]" />
                                        Service Enquiries ({userEnquiries.length})
                                      </h4>
                                      <div className="space-y-2">
                                        {userEnquiries.map((eq) => (
                                          <div key={eq.id} className="p-2.5 bg-[#FAF8F3] border border-[#EEE9DF]">
                                            <p className="font-semibold text-[#17140F]">
                                              {eq.brand} ({eq.serviceType}) — {eq.status}
                                            </p>
                                            <p className="text-[#4F4A42] mt-0.5">{eq.message}</p>
                                          </div>
                                        ))}
                                      </div>
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })()}

          {tab === "coupons" && (
            <div className="space-y-6">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (await mutate("POST", { resource: "coupon", data: newCoupon })) {
                    setNewCoupon({ code: "", discountType: "PERCENTAGE", discountValue: "10", minOrderAmount: "200" });
                  }
                }}
                className="p-5 border border-[#E7E1D5] bg-[#F6F3EC] grid grid-cols-1 sm:grid-cols-5 gap-3"
              >
                <input
                  required
                  placeholder="Code (e.g. DIWALI15)"
                  value={newCoupon.code}
                  onChange={(e) => setNewCoupon({ ...newCoupon, code: e.target.value })}
                  className="px-3 py-2 text-xs bg-white border border-[#E7E1D5]"
                />
                <select
                  value={newCoupon.discountType}
                  onChange={(e) => setNewCoupon({ ...newCoupon, discountType: e.target.value })}
                  className="px-3 py-2 text-xs bg-white border border-[#E7E1D5]"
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
                  className="px-3 py-2 text-xs bg-white border border-[#E7E1D5]"
                />
                <input
                  type="number"
                  placeholder="Min Order"
                  value={newCoupon.minOrderAmount}
                  onChange={(e) => setNewCoupon({ ...newCoupon, minOrderAmount: e.target.value })}
                  className="px-3 py-2 text-xs bg-white border border-[#E7E1D5]"
                />
                <button type="submit" className="px-4 py-2 bg-[#17140F] text-white text-xs uppercase">
                  Create Coupon
                </button>
              </form>

              <div className="space-y-2">
                {data.coupons.map((c) => (
                  <div key={c.id} className="p-4 border border-[#E7E1D5] flex items-center justify-between text-xs">
                    <div>
                      <p className="font-semibold text-sm">{c.code}</p>
                      <p className="text-[#5E584F]">
                        {c.discountType === "PERCENTAGE" ? `${c.discountValue}%` : formatINR(c.discountValue)} off • Min {formatINR(c.minOrderAmount)} • Used {c.usedCount}×
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          mutate("PATCH", { resource: "coupon", id: c.id, data: { isActive: !c.isActive } })
                        }
                        className="px-3 py-1 border border-[#E7E1D5]"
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
                      imageUrl: "",
                      ctaLabel: "Shop Now",
                      ctaHref: "/shop",
                    });
                  }
                }}
                className="p-5 border border-[#E7E1D5] bg-[#F6F3EC] space-y-3"
              >
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <select
                    value={newBanner.placement}
                    onChange={(e) => setNewBanner({ ...newBanner, placement: e.target.value })}
                    className="px-3 py-2 text-xs bg-white border border-[#E7E1D5]"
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
                    className="sm:col-span-2 px-3 py-2 text-xs bg-white border border-[#E7E1D5]"
                  />
                  <input
                    placeholder="Subtitle"
                    value={newBanner.subtitle}
                    onChange={(e) => setNewBanner({ ...newBanner, subtitle: e.target.value })}
                    className="sm:col-span-2 px-3 py-2 text-xs bg-white border border-[#E7E1D5]"
                  />
                  <button type="submit" className="px-4 py-2 bg-[#17140F] text-white text-xs uppercase">
                    Add Homepage Banner
                  </button>
                </div>
                <ImageUploader
                  label="Banner Image (Upload from Local Device)"
                  value={newBanner.imageUrl}
                  onChange={(url) => setNewBanner({ ...newBanner, imageUrl: url })}
                  defaultAspect={16 / 9}
                />
              </form>

              <div className="space-y-2">
                {data.banners.map((b) => (
                  <div key={b.id} className="p-4 border border-[#E7E1D5] flex items-center justify-between gap-3 text-xs">
                    <div>
                      <span className="text-[10px] uppercase tracking-widest text-[#D9361A] font-semibold">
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
                        className="px-3 py-1 border border-[#E7E1D5]"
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
                      coverImage: "",
                    });
                  }
                }}
                className="p-5 border border-[#E7E1D5] bg-[#F6F3EC] space-y-3"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    required
                    placeholder="Article Title *"
                    value={newBlog.title}
                    onChange={(e) => setNewBlog({ ...newBlog, title: e.target.value })}
                    className="px-3 py-2 text-xs bg-white border border-[#E7E1D5]"
                  />
                  <input
                    placeholder="Category"
                    value={newBlog.category}
                    onChange={(e) => setNewBlog({ ...newBlog, category: e.target.value })}
                    className="px-3 py-2 text-xs bg-white border border-[#E7E1D5]"
                  />
                </div>
                <ImageUploader
                  label="Cover Image (Upload from Local Device)"
                  value={newBlog.coverImage}
                  onChange={(url) => setNewBlog({ ...newBlog, coverImage: url })}
                  defaultAspect={16 / 9}
                />
                <input
                  required
                  placeholder="Excerpt *"
                  value={newBlog.excerpt}
                  onChange={(e) => setNewBlog({ ...newBlog, excerpt: e.target.value })}
                  className="w-full px-3 py-2 text-xs bg-white border border-[#E7E1D5]"
                />
                <textarea
                  required
                  rows={3}
                  placeholder="Full Article Content *"
                  value={newBlog.content}
                  onChange={(e) => setNewBlog({ ...newBlog, content: e.target.value })}
                  className="w-full px-3 py-2 text-xs bg-white border border-[#E7E1D5]"
                />
                <button type="submit" className="px-5 py-2 bg-[#17140F] text-white text-xs uppercase">
                  Publish Story
                </button>
              </form>

              <div className="space-y-2">
                {data.blogs.map((b) => (
                  <div key={b.id} className="p-4 border border-[#E7E1D5] flex items-center justify-between text-xs">
                    <div>
                      <p className="font-medium text-sm">{b.title}</p>
                      <p className="text-[#5E584F]">{b.category} • /blog/{b.slug}</p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          mutate("PATCH", { resource: "blog", id: b.id, data: { isPublished: !b.isPublished } })
                        }
                        className="px-3 py-1 border border-[#E7E1D5]"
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
                    setNewStore({ name: "", city: "", state: "", address: "", phone: "", imageUrl: "" });
                  }
                }}
                className="p-5 border border-[#E7E1D5] bg-[#F6F3EC] space-y-3"
              >
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    required
                    placeholder="Shop Name *"
                    value={newStore.name}
                    onChange={(e) => setNewStore({ ...newStore, name: e.target.value })}
                    className="px-3 py-2 text-xs bg-white border border-[#E7E1D5]"
                  />
                  <input
                    required
                    placeholder="City *"
                    value={newStore.city}
                    onChange={(e) => setNewStore({ ...newStore, city: e.target.value })}
                    className="px-3 py-2 text-xs bg-white border border-[#E7E1D5]"
                  />
                  <input
                    required
                    placeholder="State *"
                    value={newStore.state}
                    onChange={(e) => setNewStore({ ...newStore, state: e.target.value })}
                    className="px-3 py-2 text-xs bg-white border border-[#E7E1D5]"
                  />
                  <input
                    required
                    placeholder="Street Address *"
                    value={newStore.address}
                    onChange={(e) => setNewStore({ ...newStore, address: e.target.value })}
                    className="sm:col-span-2 px-3 py-2 text-xs bg-white border border-[#E7E1D5]"
                  />
                  <input
                    required
                    placeholder="Phone *"
                    value={newStore.phone}
                    onChange={(e) => setNewStore({ ...newStore, phone: e.target.value })}
                    className="px-3 py-2 text-xs bg-white border border-[#E7E1D5]"
                  />
                </div>
                <ImageUploader
                  label="Showroom Image (Upload from Local Device)"
                  value={newStore.imageUrl}
                  onChange={(url) => setNewStore({ ...newStore, imageUrl: url })}
                />
                <button type="submit" className="px-4 py-2 bg-[#17140F] text-white text-xs uppercase">
                  Add Showroom
                </button>
              </form>

              <div className="space-y-2">
                {data.stores.map((s) => (
                  <div key={s.id} className="p-4 border border-[#E7E1D5] flex items-center justify-between text-xs">
                    <div>
                      <p className="font-medium text-sm">{s.name}</p>
                      <p className="text-[#5E584F]">{s.city}, {s.state} • {s.phone}</p>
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
                <p className="text-sm text-[#5E584F]">No service enquiries yet.</p>
              ) : (
                data.enquiries.map((eq) => (
                  <div key={eq.id} className="p-4 border border-[#E7E1D5] flex flex-wrap items-center justify-between gap-4 text-xs">
                    <div>
                      <p className="font-semibold text-sm">
                        {eq.name} — {eq.brand} ({eq.serviceType})
                      </p>
                      <p className="text-[#5E584F]">{eq.email} • {eq.phone}</p>
                      <p className="mt-1 text-[#333333]">{eq.message}</p>
                    </div>
                    <select
                      value={eq.status}
                      onChange={(e) =>
                        mutate("PATCH", { resource: "enquiry", id: eq.id, data: { status: e.target.value } })
                      }
                      className="px-3 py-1.5 border border-[#E7E1D5] bg-white"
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
                <div key={r.id} className="p-4 border border-[#E7E1D5] flex flex-wrap items-center justify-between gap-4 text-xs">
                  <div className="max-w-xl">
                    <p className="font-semibold text-sm">
                      {r.authorName} ({r.rating}★) — {r.product.name}
                    </p>
                    <p className="text-[#4F4A42] mt-1">{r.comment}</p>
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
            <div className="border border-[#E7E1D5]">
              <div className="p-4 bg-[#F6F3EC] border-b border-[#E7E1D5] flex items-center gap-2 text-xs font-semibold uppercase tracking-wider">
                <MessageSquare className="w-4 h-4 text-[#D9361A]" />
                {data.subscribers.length} Newsletter Subscribers
              </div>
              <div className="divide-y divide-[#EEE9DF]">
                {data.subscribers.map((s) => (
                  <div key={s.id} className="p-3.5 flex justify-between text-xs">
                    <span>{s.email}</span>
                    <span className="text-[#6E685F]">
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
