import nodemailer from "nodemailer";

/**
 * Gmail SMTP email helper for sending order lifecycle emails:
 *   1. sendOrderCreatedEmail   - Immediately when a user places an order (payment pending)
 *   2. sendOrderPlacedEmail    - When a user submits their UPI UTR (payment verification pending)
 *   3. sendOrderConfirmedEmail - When an admin verifies payment (PAID)
 *   4. sendAdminPaymentEmail   - To the store admin when a customer submits a UTR
 *
 * Configure in .env.local (or hosting environment variables):
 *   GMAIL_USER          - Your Gmail address (e.g. "storename@gmail.com")
 *   GMAIL_APP_PASSWORD  - 16-character Google App Password (NOT your regular Gmail password)
 *                         Create at: Google Account > Security > 2-Step Verification > App passwords
 *   ADMIN_EMAIL         - Optional admin inbox(es), comma separated (defaults to GMAIL_USER)
 *   EMAIL_FROM_NAME     - Optional sender display name (defaults to "Sree Velan Watch House")
 */

export interface OrderEmailItem {
  productName: string;
  colorName?: string | null;
  quantity: number;
  unitPrice?: number;
  totalPrice?: number;
}

export interface OrderConfirmedEmailData {
  to: string;
  customerEmail?: string;
  orderNumber: string;
  orderDate?: Date | string | null;
  customerName: string;
  totalAmount: number;
  subtotal?: number;
  discountAmount?: number;
  shippingAmount?: number;
  couponCode?: string | null;
  paymentMethod?: string | null;
  merchantUpiId?: string | null;
  upiRef?: string | null;
  items: OrderEmailItem[];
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
}

export type EmailSendResult =
  | { ok: true; messageId: string }
  | { ok: false; skipped?: boolean; error: string };

function getGmailCredentials() {
  const user = process.env.GMAIL_USER?.trim() || "";
  // Google displays App Passwords grouped in 4s with spaces; strip whitespace safely.
  const pass = (process.env.GMAIL_APP_PASSWORD || "").replace(/\s+/g, "").trim();
  const fromName = process.env.EMAIL_FROM_NAME?.trim() || "Sree Velan Watch House";
  return { user, pass, fromName };
}

export function isEmailConfigured(): boolean {
  const { user, pass } = getGmailCredentials();
  return Boolean(user && pass);
}

function escapeHtml(value: unknown): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatINR(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return `₹${safe.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

interface EmailVariant {
  titlePrefix: string;
  badgeText: string;
  leadHtml: string;
  leadText: string;
  statusLabel: string;
  statusColor: string;
  totalLabel: string;
  noteHtml: string;
  noteText: string;
  subject: (orderNumber: string, storeName: string) => string;
  /** Sent to the store admin: shows the customer's details and links to the admin console. */
  forAdmin?: boolean;
}

function formatOrderDate(value?: Date | string | null): string | null {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Kolkata",
  });
}

function getPaymentMethodLabel(paymentMethod?: string | null): string {
  if (paymentMethod === "GPAY") return "Google Pay / UPI";
  if (paymentMethod === "UPI") return "UPI QR & Apps";
  return paymentMethod || "UPI";
}

function formatAddressLines(addr?: OrderConfirmedEmailData["shippingAddress"]): string[] {
  if (!addr) return [];
  return [
    addr.fullName,
    addr.addressLine1,
    addr.addressLine2,
    [addr.city, addr.state, addr.postalCode].filter(Boolean).join(", "),
    addr.country || "India",
    addr.phone ? `Phone: ${addr.phone}` : null,
  ].filter((line): line is string => Boolean(line && line.trim()));
}

const ORDER_CREATED_VARIANT: EmailVariant = {
  titlePrefix: "Order Placed",
  badgeText: "Order Placed &bull; Payment Pending",
  leadHtml:
    "Thank you for shopping with us! Your order has been <strong>placed</strong> and your selected watch(es) are reserved for <strong>30 minutes</strong> while we await your UPI payment.",
  leadText:
    "Thank you for shopping with us! Your order has been placed and your selected watch(es) are reserved for 30 minutes while we await your UPI payment.",
  statusLabel: "ORDER PLACED &bull; PAYMENT PENDING",
  statusColor: "#B45309",
  totalLabel: "Total Payable",
  noteHtml:
    "Please complete your UPI payment and enter the <strong>12-digit UTR / UPI reference number</strong> on the checkout screen so we can verify your payment and confirm your order.",
  noteText:
    "Please complete your UPI payment and enter the 12-digit UTR / UPI reference number on the checkout screen so we can verify your payment and confirm your order.",
  subject: (orderNumber, storeName) =>
    `Order Placed: ${orderNumber} – Order Details | ${storeName}`,
};

const ORDER_PLACED_VARIANT: EmailVariant = {
  titlePrefix: "Order Placed Successfully",
  badgeText: "Order Placed Successfully",
  leadHtml:
    "Your order has been <strong>placed successfully</strong>! Thank you for submitting your payment details. We are verifying your UPI reference with our bank statement and will confirm your order shortly.",
  leadText:
    "Your order has been placed successfully! Thank you for submitting your payment details. We are verifying your UPI reference with our bank statement and will confirm your order shortly.",
  statusLabel: "ORDER PLACED &bull; PAYMENT VERIFICATION PENDING",
  statusColor: "#B45309",
  totalLabel: "Order Total",
  noteHtml:
    "Once your payment is verified, we will send a final confirmation email. Your watch will be packed and dispatched within <strong>1&ndash;2 business days</strong> after verification.",
  noteText:
    "Once your payment is verified, we will send a final confirmation email. Your watch will be packed and dispatched within 1-2 business days after verification.",
  subject: (orderNumber, storeName) =>
    `Order Placed Successfully: ${orderNumber} | ${storeName}`,
};

const ORDER_CONFIRMED_VARIANT: EmailVariant = {
  titlePrefix: "Order Confirmed",
  badgeText: "Payment Received &bull; Order Confirmed",
  leadHtml:
    "Great news! We have received and verified your payment. Your order is now <strong>confirmed</strong> and being prepared for dispatch.",
  leadText:
    "We have received and verified your payment. Your order is now confirmed and being prepared for dispatch.",
  statusLabel: "PAID &amp; CONFIRMED",
  statusColor: "#047857",
  totalLabel: "Total Paid",
  noteHtml:
    "Your watch will be carefully inspected, packed, and dispatched within <strong>1&ndash;2 business days</strong>.",
  noteText: "Your watch will be packed and dispatched within 1-2 business days.",
  subject: (orderNumber, storeName) =>
    `Order Confirmed: ${orderNumber} – Payment Received | ${storeName}`,
};

const ADMIN_PAYMENT_VARIANT: EmailVariant = {
  forAdmin: true,
  titlePrefix: "Payment Submitted",
  badgeText: "Action Required &bull; Verify Payment",
  leadHtml:
    "A customer has submitted a UPI payment reference. Please check it against your bank statement.",
  leadText:
    "A customer has submitted a UPI payment reference. Please check it against your bank statement.",
  statusLabel: "PAYMENT VERIFICATION PENDING",
  statusColor: "#B45309",
  totalLabel: "Order Total",
  noteHtml:
    "After verifying, open the admin console and set the payment status to <strong>PAID</strong>. The order is then confirmed and the customer is emailed.",
  noteText:
    "After verifying, open the admin console and set the payment status to PAID. The order is then confirmed and the customer is emailed.",
  subject: (orderNumber, storeName) =>
    `Verify Payment: ${orderNumber} | ${storeName}`,
};

function buildHtml(
  data: OrderConfirmedEmailData,
  storeName: string,
  variant: EmailVariant
): string {
  const addressLineList = formatAddressLines(data.shippingAddress);
  const addressLines = addressLineList.map((line) => escapeHtml(line)).join("<br />");
  const formattedOrderDate = formatOrderDate(data.orderDate);

  const itemRows = data.items
    .map((item) => {
      const title = item.colorName
        ? `${escapeHtml(item.productName)} (${escapeHtml(item.colorName)})`
        : escapeHtml(item.productName);
      const qty = Number(item.quantity) || 1;
      const qtyDetail =
        typeof item.unitPrice === "number"
          ? `Qty: ${qty} &times; ${formatINR(item.unitPrice)}`
          : `Qty: ${qty}`;
      const lineTotal =
        typeof item.totalPrice === "number"
          ? formatINR(item.totalPrice)
          : typeof item.unitPrice === "number"
          ? formatINR(item.unitPrice * qty)
          : "—";
      return `
        <tr>
          <td style="padding:10px 0;border-bottom:1px solid #E7E1D5;font-size:14px;color:#17140F;">
            ${title}
            <div style="font-size:12px;color:#6E685F;margin-top:2px;">${qtyDetail}</div>
          </td>
          <td style="padding:10px 0;border-bottom:1px solid #E7E1D5;font-size:14px;color:#17140F;text-align:right;font-weight:600;white-space:nowrap;">
            ${lineTotal}
          </td>
        </tr>`;
    })
    .join("");

  const paymentMethodLabel = escapeHtml(getPaymentMethodLabel(data.paymentMethod));
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "").replace(/\/$/, "");

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>${escapeHtml(variant.titlePrefix)} - ${escapeHtml(data.orderNumber)}</title>
</head>
<body style="margin:0;padding:0;background-color:#F6F3EC;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#17140F;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#F6F3EC;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:580px;background-color:#FFFFFF;border:1px solid #E7E1D5;border-radius:16px;overflow:hidden;">
          <tr>
            <td style="background-color:#17140F;padding:24px 28px;">
              <div style="font-size:11px;letter-spacing:0.18em;text-transform:uppercase;color:#FFCD1F;font-weight:700;">
                ${variant.badgeText}
              </div>
              <h1 style="margin:8px 0 0;font-size:24px;line-height:1.25;color:#FFFFFF;font-weight:700;">
                ${escapeHtml(storeName)}
              </h1>
            </td>
          </tr>

          <tr>
            <td style="padding:28px;">
              <p style="margin:0 0 12px;font-size:15px;line-height:1.6;">
                Hi <strong>${variant.forAdmin ? "Admin" : escapeHtml(data.customerName)}</strong>,
              </p>
              <p style="margin:0 0 20px;font-size:15px;line-height:1.6;color:#4F4A42;">
                ${variant.leadHtml}
              </p>

              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#F6F3EC;border:1px solid #E7E1D5;border-radius:12px;margin-bottom:22px;">
                <tr>
                  <td style="padding:14px 16px;font-size:13px;color:#4F4A42;">
                    <div style="margin-bottom:4px;"><strong>Order ID:</strong> ${escapeHtml(data.orderNumber)}</div>
                    ${variant.forAdmin ? `<div style="margin-bottom:4px;"><strong>Customer:</strong> ${escapeHtml(data.customerName)}</div><div style="margin-bottom:4px;"><strong>Customer Email:</strong> ${escapeHtml(data.customerEmail)}</div>` : ""}
                    ${formattedOrderDate ? `<div style="margin-bottom:4px;"><strong>Order Date:</strong> ${escapeHtml(formattedOrderDate)}</div>` : ""}
                    <div style="margin-bottom:4px;"><strong>Payment Method:</strong> ${paymentMethodLabel}</div>
                    ${data.merchantUpiId && !data.upiRef ? `<div style="margin-bottom:4px;"><strong>Merchant UPI ID:</strong> <span style="font-family:monospace;">${escapeHtml(data.merchantUpiId)}</span></div>` : ""}
                    ${data.upiRef ? `<div style="margin-bottom:4px;"><strong>UPI Reference (UTR):</strong> <span style="font-family:monospace;">${escapeHtml(data.upiRef)}</span></div>` : ""}
                    <div><strong>Status:</strong> <span style="color:${variant.statusColor};font-weight:700;">${variant.statusLabel}</span></div>
                  </td>
                </tr>
              </table>

              <h2 style="margin:0 0 8px;font-size:14px;text-transform:uppercase;letter-spacing:0.08em;color:#4F4A42;">
                Order Summary
              </h2>
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-bottom:16px;">
                ${itemRows}
              </table>

              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="font-size:13px;color:#4F4A42;margin-bottom:24px;">
                ${
                  typeof data.subtotal === "number" && data.subtotal > 0
                    ? `<tr><td style="padding:3px 0;">Subtotal</td><td style="padding:3px 0;text-align:right;">${formatINR(data.subtotal)}</td></tr>`
                    : ""
                }
                ${
                  typeof data.discountAmount === "number" && data.discountAmount > 0
                    ? `<tr><td style="padding:3px 0;color:#047857;">Discount${data.couponCode ? ` (${escapeHtml(data.couponCode)})` : ""}</td><td style="padding:3px 0;text-align:right;color:#047857;">-${formatINR(data.discountAmount)}</td></tr>`
                    : ""
                }
                ${
                  typeof data.shippingAmount === "number"
                    ? `<tr><td style="padding:3px 0;">Insured Shipping</td><td style="padding:3px 0;text-align:right;">${data.shippingAmount === 0 ? "Complimentary" : formatINR(data.shippingAmount)}</td></tr>`
                    : ""
                }
                <tr>
                  <td style="padding:10px 0 0;border-top:1px solid #E7E1D5;font-size:16px;font-weight:700;color:#17140F;">${variant.totalLabel}</td>
                  <td style="padding:10px 0 0;border-top:1px solid #E7E1D5;font-size:16px;font-weight:700;color:#17140F;text-align:right;">${formatINR(data.totalAmount)}</td>
                </tr>
              </table>

              ${
                addressLines
                  ? `<div style="margin-bottom:22px;">
                      <h2 style="margin:0 0 6px;font-size:14px;text-transform:uppercase;letter-spacing:0.08em;color:#4F4A42;">
                        Delivery Address
                      </h2>
                      <p style="margin:0;font-size:13px;line-height:1.6;color:#4F4A42;">
                        ${addressLines}
                      </p>
                    </div>`
                  : ""
              }

              <div style="background-color:#FFFBEB;border:1px solid #FDE68A;border-radius:10px;padding:12px 14px;font-size:13px;line-height:1.55;color:#78350F;margin-bottom:20px;">
                ${variant.noteHtml}
              </div>

              ${
                siteUrl
                  ? `<p style="margin:0;text-align:center;">
                      <a href="${escapeHtml(siteUrl)}${variant.forAdmin ? "/admin" : "/account"}" style="display:inline-block;padding:11px 24px;background-color:#FFCD1F;color:#17140F;text-decoration:none;border-radius:999px;font-size:13px;font-weight:700;">
                        ${variant.forAdmin ? "Open Admin Console" : "View My Orders"}
                      </a>
                    </p>`
                  : ""
              }
            </td>
          </tr>

          <tr>
            <td style="background-color:#F6F3EC;border-top:1px solid #E7E1D5;padding:16px 28px;text-align:center;font-size:12px;color:#6E685F;">
              ${variant.forAdmin ? "Reply to this email to contact the customer." : `Thank you for shopping with ${escapeHtml(storeName)}. Reply to this email if you have any questions about your order.`}
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function buildText(
  data: OrderConfirmedEmailData,
  storeName: string,
  variant: EmailVariant
): string {
  const formattedOrderDate = formatOrderDate(data.orderDate);
  const addressLines = formatAddressLines(data.shippingAddress);

  const lines = [
    `${storeName} - ${variant.titlePrefix}`,
    "",
    `Hi ${variant.forAdmin ? "Admin" : data.customerName},`,
    "",
    variant.leadText,
    "",
    `Order ID: ${data.orderNumber}`,
    ...(variant.forAdmin
      ? [`Customer: ${data.customerName}`, `Customer Email: ${data.customerEmail ?? ""}`]
      : []),
    ...(formattedOrderDate ? [`Order Date: ${formattedOrderDate}`] : []),
    `Payment Method: ${getPaymentMethodLabel(data.paymentMethod)}`,
    ...(data.merchantUpiId && !data.upiRef ? [`Merchant UPI ID: ${data.merchantUpiId}`] : []),
    ...(data.upiRef ? [`UPI Reference (UTR): ${data.upiRef}`] : []),
    `Status: ${variant.statusLabel.replace(/&bull;/g, "-").replace(/&amp;/g, "&")}`,
    "",
    "Order Summary:",
    ...data.items.map((i) => {
      const qty = Number(i.quantity) || 1;
      const lineTotal =
        typeof i.totalPrice === "number"
          ? formatINR(i.totalPrice)
          : typeof i.unitPrice === "number"
          ? formatINR(i.unitPrice * qty)
          : null;
      return (
        `- ${i.productName}${i.colorName ? ` (${i.colorName})` : ""} x ${qty}` +
        (typeof i.unitPrice === "number" ? ` (${formatINR(i.unitPrice)} each)` : "") +
        (lineTotal ? ` - ${lineTotal}` : "")
      );
    }),
    "",
    ...(typeof data.subtotal === "number" && data.subtotal > 0
      ? [`Subtotal: ${formatINR(data.subtotal)}`]
      : []),
    ...(typeof data.discountAmount === "number" && data.discountAmount > 0
      ? [`Discount${data.couponCode ? ` (${data.couponCode})` : ""}: -${formatINR(data.discountAmount)}`]
      : []),
    ...(typeof data.shippingAmount === "number"
      ? [`Insured Shipping: ${data.shippingAmount === 0 ? "Complimentary" : formatINR(data.shippingAmount)}`]
      : []),
    `${variant.totalLabel}: ${formatINR(data.totalAmount)}`,
    ...(addressLines.length > 0 ? ["", "Delivery Address:", ...addressLines] : []),
    "",
    variant.noteText,
    "",
    ...(variant.forAdmin ? [] : [`Thank you for shopping with ${storeName}.`]),
  ];
  return lines.join("\n");
}

async function sendOrderEmail(
  data: OrderConfirmedEmailData,
  variant: EmailVariant
): Promise<EmailSendResult> {
  const { user, pass, fromName } = getGmailCredentials();
  if (!user || !pass) {
    return {
      ok: false,
      skipped: true,
      error: "Gmail SMTP not configured (set GMAIL_USER and GMAIL_APP_PASSWORD in .env.local).",
    };
  }
  if (!data.to || !data.to.includes("@")) {
    return { ok: false, skipped: true, error: "Customer email address is missing." };
  }

  try {
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: { user, pass },
    });

    const info = await transporter.sendMail({
      from: `"${fromName.replace(/"/g, "")}" <${user}>`,
      to: data.to,
      replyTo: variant.forAdmin ? data.customerEmail : undefined,
      subject: variant.subject(data.orderNumber, fromName),
      text: buildText(data, fromName, variant),
      html: buildHtml(data, fromName, variant),
    });

    return { ok: true, messageId: info.messageId };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to send email";
    console.error("Gmail order email error:", err);
    return { ok: false, error: message };
  }
}

export function sendOrderCreatedEmail(
  data: OrderConfirmedEmailData
): Promise<EmailSendResult> {
  return sendOrderEmail(data, ORDER_CREATED_VARIANT);
}

export function sendOrderPlacedEmail(
  data: OrderConfirmedEmailData
): Promise<EmailSendResult> {
  return sendOrderEmail(data, ORDER_PLACED_VARIANT);
}

/** `data.to` is the customer's address; the mail itself goes to the store admin. */
export function sendAdminPaymentEmail(
  data: OrderConfirmedEmailData
): Promise<EmailSendResult> {
  const adminEmail = process.env.ADMIN_EMAIL?.trim() || getGmailCredentials().user;
  return sendOrderEmail(
    { ...data, to: adminEmail, customerEmail: data.to },
    ADMIN_PAYMENT_VARIANT
  );
}

export function sendOrderConfirmedEmail(
  data: OrderConfirmedEmailData
): Promise<EmailSendResult> {
  return sendOrderEmail(data, ORDER_CONFIRMED_VARIANT);
}
