/**
 * Keyboard-wedge barcode scanner listener + policy/member/ID/name search helper.
 * Hardware scanners typically type characters rapidly and finish with Enter.
 */
export function createBarcodeScanner({
  minLength = 4,
  maxInterKeyDelayMs = 60,
  onScan,
  onDebugLog
} = {}) {
  let buffer = "";
  let lastKeyTime = 0;
  let enabled = true;

  function log(level, msg, meta = null) {
    if (typeof onDebugLog === "function") {
      onDebugLog({ level, scope: "BarcodeScanner", msg, meta, ts: new Date().toISOString() });
    }
    if (meta) {
      console[level]("[HW:Barcode]", msg, meta);
    } else {
      console[level]("[HW:Barcode]", msg);
    }
  }

  function handleKeydown(event) {
    if (!enabled) return;
    if (event.ctrlKey || event.altKey || event.metaKey) return;

    const activeTag = document.activeElement?.tagName?.toLowerCase() || "";
    const isManualTextBox =
      (activeTag === "input" || activeTag === "textarea") &&
      !document.activeElement?.dataset?.barcodeTarget;

    const now = Date.now();
    if (now - lastKeyTime > maxInterKeyDelayMs) {
      buffer = "";
    }
    lastKeyTime = now;

    if (event.key === "Enter") {
      const scannedValue = buffer.trim();
      buffer = "";

      if (scannedValue.length >= minLength) {
        // Prevent accidental form submit if scan came from outside a normal text input
        if (!isManualTextBox) {
          event.preventDefault();
        }
        log("log", "Barcode scan captured", { code: scannedValue });
        if (typeof onScan === "function") {
          onScan(scannedValue);
        }
      }
      return;
    }

    if (event.key.length === 1) {
      buffer += event.key;
    }
  }

  document.addEventListener("keydown", handleKeydown);
  log("log", "Barcode scanner listener initialized", { minLength, maxInterKeyDelayMs });

  return {
    setEnabled(next) {
      enabled = Boolean(next);
      buffer = "";
      log("log", `Barcode scanner ${enabled ? "enabled" : "paused"}`);
    },
    triggerManualScan(code) {
      const cleaned = String(code || "").trim();
      if (!cleaned) return;
      log("log", "Manual barcode lookup triggered", { code: cleaned });
      if (typeof onScan === "function") {
        onScan(cleaned);
      }
    },
    destroy() {
      document.removeEventListener("keydown", handleKeydown);
      log("log", "Barcode scanner listener destroyed");
    }
  };
}

/**
 * Searches an in-memory or fetched list of member/policy records by
 * barcode/Mku, policy number, SA ID/passport, phone, or full name.
 */
export function searchMemberRecords(records = [], query = "") {
  const q = String(query || "").trim().toLowerCase();
  if (!q) return records;

  return records.filter((rec) => {
    const fields = [
      rec.barcodeValue,
      rec.mku,
      rec.policyNumber,
      rec.fullName,
      rec.idOrPassport,
      rec.phone
    ]
      .filter(Boolean)
      .map((v) => String(v).toLowerCase());

    return fields.some((val) => val.includes(q));
  });
}
