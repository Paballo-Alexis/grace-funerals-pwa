export const SUPABASE_CONFIG = {
  url: "https://lruesfcfituexpmgpmru.supabase.co",
  // Paste your Supabase Project Settings -> API -> anon / publishable key below
  // (Never put a service_role or secret key in browser code)
  anonKey: "sb_publishable_cRPs6bAOb0mkN2GWcRQtug_ydpVkOYF"
};

const PHOTO_BUCKET = "program-photos";
const PRIVATE_DOCS_BUCKET = "member-docs";

export function isSupabaseReady() {
  return Boolean(
    SUPABASE_CONFIG.url &&
      SUPABASE_CONFIG.anonKey &&
      !SUPABASE_CONFIG.anonKey.includes("PASTE_YOUR_")
  );
}

async function sbRequest(path, { method = "GET", body = null, prefer = "return=representation" } = {}) {
  const res = await fetch(`${SUPABASE_CONFIG.url}/rest/v1/${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      apikey: SUPABASE_CONFIG.anonKey,
      Authorization: `Bearer ${SUPABASE_CONFIG.anonKey}`,
      Prefer: prefer
    },
    body: body ? JSON.stringify(body) : null
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Supabase error (${res.status}): ${errText}`);
  }

  const text = await res.text();
  return text ? JSON.parse(text) : null;
}

export async function uploadProgramPhoto(file, programCode) {
  if (!file || !isSupabaseReady()) return "";
  const ext = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "");
  const filePath = `${programCode}-${Date.now()}.${ext}`;

  const res = await fetch(`${SUPABASE_CONFIG.url}/storage/v1/object/${PHOTO_BUCKET}/${filePath}`, {
    method: "POST",
    headers: {
      apikey: SUPABASE_CONFIG.anonKey,
      Authorization: `Bearer ${SUPABASE_CONFIG.anonKey}`,
      "Content-Type": file.type || "image/jpeg",
      "x-upsert": "true"
    },
    body: file
  });

  if (!res.ok) {
    throw new Error(`Photo upload failed (${res.status})`);
  }

  return `${SUPABASE_CONFIG.url}/storage/v1/object/public/${PHOTO_BUCKET}/${filePath}`;
}

export async function uploadPrivateMemberDocument({ file, policyNumber, personId, slot, uploadedBy }) {
  if (!file || !isSupabaseReady()) return null;

  const cleanPolicy = String(policyNumber || "MEMBER").replace(/[^a-zA-Z0-9_-]/g, "_");
  const cleanPerson = String(personId || "self").replace(/[^a-zA-Z0-9_-]/g, "_");
  const cleanSlot = String(slot || "other").replace(/[^a-zA-Z0-9_-]/g, "_");
  const ext = (file.name.split(".").pop() || "bin").toLowerCase().replace(/[^a-z0-9]/g, "");
  const docId = `DOC-${Date.now()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
  const storagePath = `${cleanPolicy}/${cleanPerson}/${cleanSlot}/${docId}.${ext}`;

  const uploadRes = await fetch(
    `${SUPABASE_CONFIG.url}/storage/v1/object/${PRIVATE_DOCS_BUCKET}/${storagePath}`,
    {
      method: "POST",
      headers: {
        apikey: SUPABASE_CONFIG.anonKey,
        Authorization: `Bearer ${SUPABASE_CONFIG.anonKey}`,
        "Content-Type": file.type || "application/octet-stream",
        "x-upsert": "true"
      },
      body: file
    }
  );

  if (!uploadRes.ok) {
    const errText = await uploadRes.text();
    throw new Error(`Private document upload failed (${uploadRes.status}): ${errText}`);
  }

  await sbRequest("member_documents?on_conflict=doc_id", {
    method: "POST",
    prefer: "resolution=merge-duplicates,return=minimal",
    body: {
      doc_id: docId,
      policy_number: policyNumber || "",
      doc_type: `${cleanPerson}:${cleanSlot}`,
      file_name: file.name,
      file_path: storagePath,
      uploaded_by: uploadedBy || policyNumber || "client"
    }
  });

  return {
    docId,
    storagePath,
    fileName: file.name
  };
}

export async function getSignedMemberDocumentUrl(storagePath, expiresInSeconds = 120) {
  if (!storagePath || !isSupabaseReady()) return "";
  const res = await fetch(
    `${SUPABASE_CONFIG.url}/storage/v1/object/sign/${PRIVATE_DOCS_BUCKET}/${storagePath}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: SUPABASE_CONFIG.anonKey,
        Authorization: `Bearer ${SUPABASE_CONFIG.anonKey}`
      },
      body: JSON.stringify({ expiresIn: expiresInSeconds })
    }
  );

  if (!res.ok) {
    throw new Error(`Could not sign document URL (${res.status})`);
  }

  const data = await res.json();
  if (!data?.signedURL) return "";
  return data.signedURL.startsWith("http")
    ? data.signedURL
    : `${SUPABASE_CONFIG.url}/storage/v1${data.signedURL}`;
}

export async function fetchMembersWithDependantsFromCloud() {
  if (!isSupabaseReady()) return null;
  const [rows, depRows] = await Promise.all([
    sbRequest("members?select=*&order=created_at.desc"),
    sbRequest("dependants?select=*&order=created_at.asc")
  ]);

  const depsByMember = new Map();
  for (const d of depRows || []) {
    const list = depsByMember.get(d.member_client_id) || [];
    list.push({
      depId: d.dep_id,
      fullName: d.full_name,
      relation: d.relation,
      idOrDob: d.id_or_dob,
      waitingPeriodEnd: d.waiting_period_end || ""
    });
    depsByMember.set(d.member_client_id, list);
  }

  return (rows || []).map((r) => ({
    clientId: r.client_id,
    barcodeValue: r.client_id,
    mku: r.client_id,
    policyNumber: r.policy_number,
    pin: r.pin || "",
    fullName: r.full_name,
    idOrPassport: r.id_or_passport,
    phone: r.phone,
    location: r.location || "",
    branchCode: r.branch_code || "MATATIELE",
    packageName: r.package_name,
    monthlyPremiumZar: Number(r.monthly_premium_zar || 0),
    joiningFeeZar: Number(r.joining_fee_zar || 0),
    joiningFeePaid: Boolean(r.joining_fee_paid),
    status: r.status || "active",
    waitingPeriodEnd: r.waiting_period_end || "",
    updatedAt: r.updated_at || "",
    dependants: depsByMember.get(r.client_id) || []
  }));
}

export async function findMemberForLoginCloud(identifier) {
  if (!isSupabaseReady()) return null;
  const raw = String(identifier || "").trim();
  if (!raw) return null;

  const digits = raw.replace(/\D/g, "");
  const phoneVariants = new Set([raw]);
  if (digits.startsWith("0") && digits.length === 10) {
    phoneVariants.add(`+27${digits.slice(1)}`);
  } else if (digits.startsWith("27") && digits.length === 11) {
    phoneVariants.add(`0${digits.slice(2)}`);
    phoneVariants.add(`+${digits}`);
  }

  const orFilters = [
    `client_id.ilike.${encodeURIComponent(raw)}`,
    `policy_number.ilike.${encodeURIComponent(raw)}`,
    `id_or_passport.eq.${encodeURIComponent(raw)}`
  ];
  phoneVariants.forEach((p) => {
    orFilters.push(`phone.eq.${encodeURIComponent(p)}`);
  });

  const rows = await sbRequest(`members?or=(${orFilters.join(",")})&limit=1`);
  if (!rows || !rows.length) return null;
  const r = rows[0];

  const depRows = await sbRequest(
    `dependants?member_client_id=eq.${encodeURIComponent(r.client_id)}&order=created_at.asc`
  );

  return {
    clientId: r.client_id,
    policyNumber: r.policy_number,
    pin: r.pin || "",
    fullName: r.full_name,
    idOrPassport: r.id_or_passport,
    phone: r.phone,
    location: r.location || "",
    branchCode: r.branch_code || "MATATIELE",
    packageName: r.package_name,
    monthlyPremiumZar: Number(r.monthly_premium_zar || 0),
    joiningFeeZar: Number(r.joining_fee_zar || 0),
    joiningFeePaid: Boolean(r.joining_fee_paid),
    status: r.status || "active",
    waitingPeriodEnd: r.waiting_period_end || "",
    updatedAt: r.updated_at || "",
    dependants: (depRows || []).map((d) => ({
      depId: d.dep_id,
      fullName: d.full_name,
      relation: d.relation,
      idOrDob: d.id_or_dob,
      waitingPeriodEnd: d.waiting_period_end || ""
    }))
  };
}

export async function syncMemberToCloud(member) {
  if (!isSupabaseReady()) return;
  const payload = {
    client_id: member.clientId,
    policy_number: member.policyNumber,
    full_name: member.fullName,
    id_or_passport: member.idOrPassport,
    phone: member.phone,
    location: String(member.location || "").trim() || null,
    branch_code: member.branchCode || "MATATIELE",
    package_name: member.packageName,
    monthly_premium_zar: Number(member.monthlyPremiumZar || 0),
    joining_fee_zar: Number(member.joiningFeeZar || 0),
    joining_fee_paid: Boolean(member.joiningFeePaid),
    status: member.status || "active",
    waiting_period_end: member.waitingPeriodEnd || null,
    updated_at: member.updatedAt || new Date().toISOString()
  };
  if (member.pin) {
    payload.pin = String(member.pin).trim();
  }

  await sbRequest("members?on_conflict=client_id", {
    method: "POST",
    prefer: "resolution=merge-duplicates,return=minimal",
    body: payload
  });
}

export async function syncDependantToCloud(memberClientId, dep) {
  if (!isSupabaseReady()) return;
  await sbRequest("dependants?on_conflict=dep_id", {
    method: "POST",
    prefer: "resolution=merge-duplicates,return=minimal",
    body: {
      dep_id: dep.depId,
      member_client_id: memberClientId,
      full_name: dep.fullName,
      relation: dep.relation,
      id_or_dob: dep.idOrDob,
      waiting_period_end: dep.waitingPeriodEnd || null
    }
  });
}

export async function deleteDependantFromCloud(depId) {
  if (!isSupabaseReady() || !depId) return;
  await sbRequest(`dependants?dep_id=eq.${encodeURIComponent(depId)}`, {
    method: "DELETE",
    prefer: "return=minimal"
  });
}

export async function recordLedgerEntryCloud(entry) {
  if (!isSupabaseReady()) return;
  await sbRequest("ledger_entries", {
    method: "POST",
    prefer: "return=minimal",
    body: entry
  });
}

export async function recordCashupCloud(cashup) {
  if (!isSupabaseReady()) return;
  await sbRequest("cashups", {
    method: "POST",
    prefer: "return=minimal",
    body: cashup
  });
}

export async function fetchClaimsFromCloud() {
  if (!isSupabaseReady()) return null;
  const rows = await sbRequest("claims?select=*&order=created_at.desc");
  return (rows || []).map((r) => ({
    claimNumber: r.claim_number,
    policyNumber: r.policy_number,
    deceasedName: r.deceased_name,
    dateOfDeath: r.date_of_death,
    causeType: r.cause_type,
    claimant: r.claimant,
    flags: Array.isArray(r.flags) ? r.flags : [],
    stage: r.stage || "submitted",
    createdAt: r.created_at
  }));
}

export async function fetchClaimsByPolicyCloud(policyNumber) {
  if (!isSupabaseReady() || !policyNumber) return [];
  const rows = await sbRequest(
    `claims?policy_number=eq.${encodeURIComponent(policyNumber)}&order=created_at.desc`
  );
  return (rows || []).map((r) => ({
    claimNumber: r.claim_number,
    policyNumber: r.policy_number,
    deceasedName: r.deceased_name,
    dateOfDeath: r.date_of_death,
    causeType: r.cause_type,
    claimant: r.claimant,
    flags: Array.isArray(r.flags) ? r.flags : [],
    stage: r.stage || "submitted",
    createdAt: r.created_at
  }));
}

export async function upsertClaimCloud(claim) {
  if (!isSupabaseReady()) return;
  await sbRequest("claims?on_conflict=claim_number", {
    method: "POST",
    prefer: "resolution=merge-duplicates,return=minimal",
    body: {
      claim_number: claim.claimNumber,
      policy_number: claim.policyNumber,
      deceased_name: claim.deceasedName,
      date_of_death: claim.dateOfDeath,
      cause_type: claim.causeType,
      claimant: claim.claimant,
      flags: claim.flags || [],
      stage: claim.stage || "submitted"
    }
  });
}

export async function fetchMediaProgramsFromCloud() {
  if (!isSupabaseReady()) return null;
  const now = Date.now();
  const rows = await sbRequest(`media_programs?expires_at=gt.${now}&select=*&order=created_at.desc`);
  return (rows || []).map((r) => ({
    id: r.id,
    programCode: r.program_code,
    visibility: r.visibility || "qr_only",
    category: r.category || "upcoming",
    title: r.title,
    eventDate: r.event_date || "",
    venue: r.venue || "",
    videoUrl: r.video_url || "",
    caption: r.caption || "",
    programOrder: r.program_order || "",
    imageUrl: r.image_url || "",
    createdAt: Number(r.created_at || now),
    expiresAt: Number(r.expires_at || now + 14 * 86400000)
  }));
}

export async function fetchProgramByCodeCloud(programCode) {
  if (!isSupabaseReady()) return null;
  const code = String(programCode || "").trim().toUpperCase();
  if (!code) return null;
  const now = Date.now();
  const rows = await sbRequest(
    `media_programs?program_code=ilike.${encodeURIComponent(code)}&expires_at=gt.${now}&limit=1`
  );
  if (!rows || !rows.length) return null;
  const r = rows[0];
  return {
    id: r.id,
    programCode: r.program_code,
    visibility: r.visibility || "qr_only",
    category: r.category || "upcoming",
    title: r.title,
    eventDate: r.event_date || "",
    venue: r.venue || "",
    videoUrl: r.video_url || "",
    caption: r.caption || "",
    programOrder: r.program_order || "",
    imageUrl: r.image_url || "",
    createdAt: Number(r.created_at || now),
    expiresAt: Number(r.expires_at || now + 14 * 86400000)
  };
}

export async function upsertMediaProgramCloud(item) {
  if (!isSupabaseReady()) return;
  await sbRequest("media_programs?on_conflict=id", {
    method: "POST",
    prefer: "resolution=merge-duplicates,return=minimal",
    body: {
      id: item.id,
      program_code: item.programCode,
      visibility: item.visibility,
      category: item.category,
      title: item.title,
      event_date: item.eventDate || null,
      venue: item.venue || "",
      video_url: item.videoUrl || "",
      caption: item.caption || "",
      program_order: item.programOrder || "",
      image_url: item.imageUrl || "",
      created_at: item.createdAt,
      expires_at: item.expiresAt
    }
  });
}

export async function deleteMediaProgramFromCloud(id) {
  if (!isSupabaseReady() || !id) return;
  await sbRequest(`media_programs?id=eq.${encodeURIComponent(id)}`, {
    method: "DELETE",
    prefer: "return=minimal"
  });
}

export async function writeAuditLogCloud({ actorName, actorRole, branchCode, action, entityType, entityId, details = {} }) {
  if (!isSupabaseReady()) return;
  try {
    await sbRequest("audit_logs", {
      method: "POST",
      prefer: "return=minimal",
      body: {
        actor_name: actorName || "unknown",
        actor_role: actorRole || "staff",
        branch_code: branchCode || "MATATIELE",
        action,
        entity_type: entityType,
        entity_id: String(entityId),
        details
      }
    });
  } catch {
    // Keep staff flow non-blocking if a transient audit call fails
  }
}
