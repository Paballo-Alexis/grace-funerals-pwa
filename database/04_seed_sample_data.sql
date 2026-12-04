<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Sign In — Grace Funeral Service</title>
  <meta name="theme-color" content="#1B3B82" />
  <link rel="manifest" href="./manifest.webmanifest" />
  <link rel="stylesheet" href="./assets/css/tokens.css" />
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      min-height: 100vh;
      background: var(--bg-canvas);
      color: var(--color-brown-ink);
      font-family: var(--font-sans);
      display: grid;
      grid-template-columns: 1fr 1.05fr;
    }
    .visual-pane {
      position: relative;
      background: var(--bg-subtle) url("./assets/media/login-chapel-backdrop.webp") center/cover no-repeat;
      display: flex;
      flex-direction: column;
      justify-content: flex-end;
      padding: 36px;
      border-right: 1px solid var(--border-warm);
    }
    .visual-pane::before {
      content: "";
      position: absolute;
      inset: 0;
      background: linear-gradient(180deg, rgba(250, 248, 245, 0.12) 0%, rgba(19, 41, 92, 0.72) 100%);
    }
    .visual-caption {
      position: relative;
      z-index: 1;
      color: #ffffff;
      max-width: 440px;
    }
    .visual-caption h2 {
      font-family: var(--font-display);
      font-size: 1.9rem;
      line-height: 1.2;
      margin-bottom: 10px;
      font-weight: 600;
    }
    .visual-caption p {
      font-size: 0.96rem;
      opacity: 0.94;
    }

    .auth-pane {
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 32px 20px;
    }
    .auth-card {
      width: 100%;
      max-width: 440px;
      background: var(--bg-surface);
      border: 1px solid var(--border-warm);
      border-radius: var(--radius-card);
      padding: 28px;
      box-shadow: var(--shadow-soft);
    }
    .top-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      margin-bottom: 20px;
    }
    .logo-wrap img {
      height: 44px;
      width: auto;
      display: block;
    }
    .back-link {
      font-size: 0.88rem;
      color: var(--color-royal);
      text-decoration: none;
      font-weight: 600;
    }
    .eyebrow {
      font-size: 0.78rem;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: var(--color-gold);
      font-weight: 700;
      margin-bottom: 6px;
    }
    h1 {
      font-family: var(--font-display);
      font-size: 1.7rem;
      color: var(--color-royal);
      margin-bottom: 6px;
      font-weight: 600;
    }
    .subtitle {
      font-size: 0.92rem;
      color: var(--color-brown-muted);
      margin-bottom: 18px;
    }

    .mode-switch {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 6px;
      padding: 4px;
      border-radius: var(--radius-pill);
      background: var(--bg-subtle);
      border: 1px solid var(--border-warm);
      margin-bottom: 20px;
    }
    .mode-btn {
      padding: 9px 14px;
      border-radius: var(--radius-pill);
      border: none;
      background: transparent;
      color: var(--color-brown-ink);
      font-weight: 600;
      font-size: 0.9rem;
      cursor: pointer;
    }
    .mode-btn.active {
      background: var(--color-royal);
      color: #ffffff;
    }

    .field { margin-bottom: 14px; }
    label {
      display: block;
      font-size: 0.88rem;
      font-weight: 600;
      margin-bottom: 6px;
    }
    input, select {
      width: 100%;
      padding: 11px 13px;
      border-radius: var(--radius-input);
      border: 1px solid var(--border-warm);
      background: var(--bg-canvas);
      color: var(--color-brown-ink);
      font-family: inherit;
      font-size: 0.95rem;
    }
    .btn-submit {
      width: 100%;
      margin-top: 6px;
      padding: 12px 20px;
      border-radius: var(--radius-pill);
      border: none;
      background: var(--color-royal);
      color: #ffffff;
      font-weight: 600;
      font-size: 0.96rem;
      cursor: pointer;
    }
    .btn-submit:hover { background: var(--color-royal-dark); }

    .notice {
      margin-top: 14px;
      padding: 12px 14px;
      border-radius: 12px;
      background: var(--bg-gold-soft);
      border: 1px solid var(--color-gold);
      font-size: 0.86rem;
      color: var(--color-brown-ink);
    }
    .error-msg {
      margin-top: 12px;
      padding: 10px 14px;
      border-radius: 12px;
      background: #fef2f2;
      border: 1px solid #fecaca;
      color: #991b1b;
      font-size: 0.88rem;
      display: none;
    }
    .error-msg.show { display: block; }

    @media (max-width: 860px) {
      body { grid-template-columns: 1fr; }
      .visual-pane { min-height: 210px; border-right: none; border-bottom: 1px solid var(--border-warm); }
    }
  </style>
</head>
<body>
  <aside class="visual-pane" aria-hidden="true">
    <div class="visual-caption">
      <div class="eyebrow" style="color: #f3d27a;">Grace Group Trading</div>
      <h2>Dignified care, clear records, and peace of mind.</h2>
      <p>Access policy details, waiting-period status, digital receipts, or branch operations in one calm workspace.</p>
    </div>
  </aside>

  <main class="auth-pane">
    <div class="auth-card">
      <div class="top-bar">
        <a class="logo-wrap" href="./index.html" aria-label="Back to home">
          <img src="./assets/media/brand-logo-primary.png" alt="Grace Funeral Service Logo" />
        </a>
        <a class="back-link" href="./index.html">← Home</a>
      </div>

      <div class="eyebrow" id="portal-eyebrow">Policyholder Portal</div>
      <h1 id="portal-heading">Client Sign In</h1>
      <p class="subtitle" id="portal-subtitle">View your policy status, dependants, barcode card, receipts, and appointments.</p>

      <div class="mode-switch" role="tablist" aria-label="Sign-in role">
        <button type="button" class="mode-btn active" id="tab-client" role="tab" aria-selected="true">Client</button>
        <button type="button" class="mode-btn" id="tab-staff" role="tab" aria-selected="false">Staff / Admin</button>
      </div>

      <form id="login-form">
        <!-- Client login fields -->
        <div id="client-fields">
          <div class="field">
            <label for="client-identifier">Policy Number, Member ID (Mku), or Phone</label>
            <input id="client-identifier" name="identifier" type="text" placeholder="e.g. GFS0001193 or +27739492199" />
          </div>
          <div class="field">
            <label for="client-passcode">PIN / Access Passcode</label>
            <input id="client-passcode" name="passcode" type="password" placeholder="Enter your passcode" />
          </div>
        </div>

        <!-- Staff / Admin login fields -->
        <div id="staff-fields" style="display: none;">
          <div class="field">
            <label for="staff-email">Staff Email or Username</label>
            <input id="staff-email" name="email" type="email" placeholder="staff@gracegrouptrading.co.za" />
          </div>
          <div class="field">
            <label for="staff-password">Password</label>
            <input id="staff-password" name="password" type="password" placeholder="Enter password" />
          </div>
          <div class="field">
            <label for="staff-role-preview">Demo / Preview Role (Before Live Auth API)</label>
            <select id="staff-role-preview" name="role">
              <option value="staff">Staff / Branch User</option>
              <option value="admin">Admin / Parlour Owner</option>
            </select>
          </div>
        </div>

        <button type="submit" class="btn-submit" id="submit-btn">Continue to Client Portal</button>
        <div id="login-error" class="error-msg" role="alert"></div>
      </form>

      <div class="notice">
        <strong>POPIA &amp; Security Note:</strong> Role permissions and POPIA audit logging are enforced on the session/API layer—client accounts only access their own policy records, while staff and admin access is scoped by role.
      </div>
    </div>
  </main>

  <script type="module">
    import { createSession, getRoleHomePath } from "./assets/js/auth-guard.js";

    const tabClient = document.getElementById("tab-client");
    const tabStaff = document.getElementById("tab-staff");
    const clientFields = document.getElementById("client-fields");
    const staffFields = document.getElementById("staff-fields");
    const eyebrow = document.getElementById("portal-eyebrow");
    const heading = document.getElementById("portal-heading");
    const subtitle = document.getElementById("portal-subtitle");
    const submitBtn = document.getElementById("submit-btn");
    const form = document.getElementById("login-form");
    const errorBox = document.getElementById("login-error");

    let mode = "client";

    function setMode(nextMode) {
      mode = nextMode;
      errorBox.classList.remove("show");
      errorBox.textContent = "";

      const isClient = mode === "client";
      tabClient.classList.toggle("active", isClient);
      tabClient.setAttribute("aria-selected", String(isClient));
      tabStaff.classList.toggle("active", !isClient);
      tabStaff.setAttribute("aria-selected", String(!isClient));

      clientFields.style.display = isClient ? "block" : "none";
      staffFields.style.display = isClient ? "none" : "block";

      eyebrow.textContent = isClient ? "Policyholder Portal" : "Operations & Admin Workspace";
      heading.textContent = isClient ? "Client Sign In" : "Staff & Admin Sign In";
      subtitle.textContent = isClient
        ? "View your policy status, dependants, barcode card, receipts, and appointments."
        : "Scan barcodes, manage registry/ledger/cash-ups/claims, and review POPIA & SMS logs.";
      submitBtn.textContent = isClient ? "Continue to Client Portal" : "Continue to Staff Portal";
    }

    tabClient.addEventListener("click", () => setMode("client"));
    tabStaff.addEventListener("click", () => setMode("staff"));

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      errorBox.classList.remove("show");

      if (mode === "client") {
        const identifier = document.getElementById("client-identifier").value.trim();
        const passcode = document.getElementById("client-passcode").value.trim();
        if (!identifier || !passcode) {
          errorBox.textContent = "Please enter your policy/member identifier and passcode.";
          errorBox.classList.add("show");
          return;
        }
        const session = createSession({
          role: "client",
          displayName: identifier,
          identifier,
          branchCode: "MATATIELE"
        });
        window.location.href = getRoleHomePath(session.role);
      } else {
        const email = document.getElementById("staff-email").value.trim();
        const password = document.getElementById("staff-password").value.trim();
        const selectedRole = document.getElementById("staff-role-preview").value;
        if (!email || !password) {
          errorBox.textContent = "Please enter your staff email and password.";
          errorBox.classList.add("show");
          return;
        }
        const session = createSession({
          role: selectedRole,
          displayName: email.split("@")[0],
          email,
          branchCode: "MATATIELE"
        });
        window.location.href = getRoleHomePath(session.role);
      }
    });
  </script>
</body>
</html>
