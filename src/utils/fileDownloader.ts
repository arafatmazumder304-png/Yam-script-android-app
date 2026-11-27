/**
 * Fashion Order Invoice & Authenticity Voucher Utility
 * Generates verified order receipts with tracking/exchange codes and garment care instructions.
 */

export function triggerDigitalDownload(
  productName: string,
  version: string,
  licenseKey: string,
  orderNumber: string,
  customerName: string
) {
  const sanitizedName = productName.toLowerCase().replace(/[^a-z0-9]/g, '_');
  const filename = `${sanitizedName}_invoice_voucher.txt`;

  const receipt = `=============================================================================
YAM FASHION STORE - OFFICIAL ORDER INVOICE & AUTHENTICITY VOUCHER
=============================================================================

Item Purchased:      ${productName}
Size / Variant:      ${version}
Customer Name:       ${customerName}
Order ID:            ${orderNumber}
Tracking / Voucher:  ${licenseKey}
Issued At:           ${new Date().toISOString()}
Authenticity:        100% GENUINE FASHION ITEM - VERIFIED BY YAM FASHION

=============================================================================
DELIVERY, SIZING & 7-DAY EXCHANGE POLICY
=============================================================================

1. Express Courier Dispatch:
   - Dhaka Metro: 24 Hours Express Doorstep Delivery
   - Outside Dhaka: 24-48 Hours Nationwide Delivery

2. 7-Day Easy Size & Fit Exchange:
   - Keep original tags, dust bag, and box intact.
   - Present your Tracking / Exchange Voucher Code:
     VOUCHER_CODE="${licenseKey}"

3. Care Guidelines:
   - Follow wash & garment care instructions inside the product details tab.

=============================================================================
STYLE CONCIERGE & ORDER SUPPORT
=============================================================================
Official WhatsApp Hotline: 01915985602
Email Support: arafatmazumder304@gmail.com
Storefront: YAM Fashion Store

(c) 2026 YAM Fashion Store. All rights reserved.
`;

  const blob = new Blob([receipt], { type: 'text/plain;charset=utf-8' });
  const downloadUrl = window.URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = downloadUrl;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  window.URL.revokeObjectURL(downloadUrl);
}
