const SESSION_STORAGE_KEY = "grace_funerals_session_v1";
const FALLBACK_KEYS = ["grace_funerals_session", "gfs_session", "auth_session"];

function logAuth(level, msg, data = null) {
  const prefix = "[Auth:Guard]";
  if (data) {
    console[level](prefix, msg, data);
  } else {
    console[level](prefix, msg);
  }
}

export function createSession({ role, displayName, identifier = "", email = "", branchCode = "MAIN" }) {
  const normalizedRole = ["client", "staff", "admin"].includes(role) ? role : "client";
  const session = {
    role: normalizedRole,
    displayName: displayName || "User",
    identifier,
    email,
    branchCode,
    issuedAt: new Date().toISOString()
  };

  try {
    const serialized = JSON.stringify(session);
    sessionStorage.setItem(SESSION_STORAGE_KEY, serialized);
    for (const key of FALLBACK_KEYS) {
      sessionStorage.setItem(key, serialized);
    }
    logAuth("log", "Created session", { role: session.role, branchCode: session.branchCode });
  } catch (err) {
    logAuth("warn", "Could not persist session in sessionStorage", String(err));
  }

  return session;
}

export function getActiveSession() {
  try {
    let raw = sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) {
      for (const key of FALLBACK_KEYS) {
        const candidate = sessionStorage.getItem(key) || localStorage.getItem(key);
        if (candidate) {
          raw = candidate;
          sessionStorage.setItem(SESSION_STORAGE_KEY, candidate);
          break;
        }
      }
    }
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !["client", "staff", "admin"].includes(parsed.role)) return null;
    return parsed;
  } catch (err) {
    logAuth("warn", "Failed reading session", String(err));
    return null;
  }
}

export function clearSession(redirectToLogin = false, loginPath = "../login.html") {
  try {
    sessionStorage.removeItem(SESSION_STORAGE_KEY);
    for (const key of FALLBACK_KEYS) {
      sessionStorage.removeItem(key);
      localStorage.removeItem(key);
    }
    logAuth("log", "Cleared session");
  } catch (err) {
    logAuth("warn", "Failed clearing session", String(err));
  }
  if (redirectToLogin) {
    window.location.href = loginPath;
  }
}

export function getRoleHomePath(role, basePrefix = ".") {
  if (role === "admin" || role === "staff") {
    return `${basePrefix}/staff/dashboard.html`;
  }
  return `${basePrefix}/client/dashboard.html`;
}

/**
 * Guards protected pages by checking active session and allowed RBAC roles.
 * Note: UI guards prevent accidental navigation, while backend/DB policies
 * enforce true authorization.
 */
export function requireRole(allowedRoles = [], { loginPath = "../login.html" } = {}) {
  const session = getActiveSession();

  if (!session) {
    logAuth("warn", "Unauthenticated access blocked; redirecting to login", { allowedRoles });
    window.location.href = loginPath;
    return null;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(session.role)) {
    logAuth("warn", "Role not permitted for route", {
      currentRole: session.role,
      allowedRoles
    });
    const fallback = session.role === "client" ? "../client/dashboard.html" : "./dashboard.html";
    window.location.href = fallback;
    return null;
  }

  return session;
}
