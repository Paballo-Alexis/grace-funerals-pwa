/**
 * Generates and prints clean 58mm or 80mm thermal slips (member barcode slip
 * or payment receipt) via the browser print dialog, including Client/Member ID,
 * Name & Surname, and barcode/reference code.
 */
function escapeHtml(str = "") {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function logPrint(level, msg, meta = null) {
  if (meta) {
    console[level]("[HW:ThermalPrint]", msg, meta);
  } else {
    console[level]("[HW:ThermalPrint]", msg);
  }
}

export function buildThermalSlipHtml({
  widthMm = 58, // 58 or 80
  slipType = "member_card", // "member_card" | "payment_receipt"
  brandName = "Grace Funeral Service",
  branchCode = "MATATIELE",
  clientId = "",
  fullName = "",
  policyNumber = "",
  barcodeValue = "",
  packageName = "",
  policyStatus = "",
  waitingPeriodEnd = "",
  receiptNumber = "",
  amountZar = null,
  paymentMethod = "",
  periodCovered = "",
  issuedAt = new Date().toLocaleString("en-ZA")
} = {}) {
  const paperWidth = widthMm === 80 ? "80mm" : "58mm";
  const codeText = barcodeValue || policyNumber || clientId || "N/A";

  const receiptRows =
    slipType === "payment_receipt"
      ? `
        <div class="row"><span>Receipt #:</span><strong>${escapeHtml(receiptNumber || "PENDING")}</strong></div>
        <div class="row"><span>Period:</span><span>${escapeHtml(periodCovered || "-")}</span></div>
        <div class="row"><span>Method:</span><span>${escapeHtml(paymentMethod || "-")}</span></div>
        <div class="row total"><span>Amount Paid:</span><span>R${Number(amountZar || 0).toFixed(2)}</span></div>
      `
      : `
        <div class="row"><span>Plan:</span><span>${escapeHtml(packageName || "-")}</span></div>
        <div class="row"><span>Status:</span><span>${escapeHtml(policyStatus || "-")}</span></div>
        <div class="row"><span>Waiting End:</span><span>${escapeHtml(waitingPeriodEnd || "-")}</span></div>
      `;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Thermal Slip - ${escapeHtml(fullName || policyNumber)}</title>
  <style>
    @page { size: ${paperWidth} auto; margin: 2mm; }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      width: ${paperWidth};
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      color: #111111;
      background: #ffffff;
      padding: 4px;
      font-size: ${widthMm === 80 ? "12px" : "10.5px"};
      line-height: 1.35;
    }
    .center { text-align: center; }
    .brand { font-weight: 700; font-size: ${widthMm === 80 ? "14px" : "12px"}; text-transform: uppercase; }
    .meta { font-size: 0.85em; color: #333333; margin-top: 2px; }
    .divider { border-top: 1px dashed #222222; margin: 7px 0; }
    .row { display: flex; justify-content: space-between; gap: 6px; margin: 3px 0; }
    .total { font-weight: 700; font-size: 1.1em; border-top: 1px solid #222222; padding-top: 4px; margin-top: 5px; }
    .barcode-box {
      margin: 8px 0 4px;
      padding: 6px 4px;
      border: 1px solid #222222;
      text-align: center;
    }
    .barcode-bars {
      font-family: "Libre Barcode 39", "IDAutomationHC39M", ui-monospace, monospace;
      font-size: ${widthMm === 80 ? "22px" : "18px"};
      letter-spacing: 2px;
      font-weight: 700;
      word-break: break-all;
    }
    .barcode-code { font-size: 0.9em; font-weight: 700; margin-top: 3px; }
    .foot { margin-top: 8px; font-size: 0.8em; text-align: center; color: #333333; }
  </style>
</head>
<body>
  <div class="center">
    <div class="brand">${escapeHtml(brandName)}</div>
    <div class="meta">Branch: ${escapeHtml(branchCode)} • ${escapeHtml(issuedAt)}</div>
  </div>

  <div class="divider"></div>

  <div class="row"><span>Client ID:</span><strong>${escapeHtml(clientId || "-")}</strong></div>
  <div class="row"><span>Name:</span><strong>${escapeHtml(fullName || "-")}</strong></div>
  <div class="row"><span>Policy #:</span><strong>${escapeHtml(policyNumber || "-")}</strong></div>

  ${receiptRows}

  <div class="barcode-box">
    <div class="barcode-bars">*${escapeHtml(codeText)}*</div>
    <div class="barcode-code">${escapeHtml(codeText)}</div>
  </div>

  <div class="foot">Keep this slip for branch &amp; payment verification.</div>

  <script>
    window.addEventListener("load", () => {
      setTimeout(() => {
        window.print();
      }, 150);
    });
  <\/script>
</body>
</html>`;
}

export function printThermalSlip(slipOptions = {}) {
  const html = buildThermalSlipHtml(slipOptions);
  const printWin = window.open("", "_blank", "width=380,height=600");

  if (!printWin) {
    logPrint("error", "Popup blocked when opening thermal print window");
    return { printed: false, reason: "POPUP_BLOCKED", html };
  }

  printWin.document.open();
  printWin.document.write(html);
  printWin.document.close();
  logPrint("log", "Sent thermal slip to print window", {
    widthMm: slipOptions.widthMm || 58,
    slipType: slipOptions.slipType || "member_card",
    policyNumber: slipOptions.policyNumber || ""
  });
  return { printed: true };
}
