import crypto from "node:crypto";
import { cookies } from "next/headers";
import { createClient } from "@supabase/supabase-js";
import type { AdminActor } from "@/lib/admin/types";
import type { Database, Json } from "@/lib/supabase/database.types";
import { getSupabaseEnv, isSupabaseConfigured } from "@/lib/supabase/env";

export const SUPERADMIN_ALLOWED_EMAILS = [
  "kvrkkumar@gmail.com",
  "info@aveeranex.com",
  "aveeranex@gmail.com",
] as const;

export const SUPERADMIN_GATE_COOKIE = "aveeranex_superadmin_gate";

const SUPERADMIN_CONFIG_ID = "superadmin_gate";
const DEFAULT_SEED_SALT = "aveeranex_superadmin_seed_v1_2026";
const DEFAULT_SEED_HASH =
  "9c57dfbc534c624633ff25cb604272679f51ab71cdf86ea4ac83a121c51d78919d38bf1bf01d4bbc36ea5f7280586b9d5e1da2b59a5a8cc8f930f992d6d57618";
const GATE_TOKEN_TTL_MS = 12 * 60 * 60 * 1000;

interface SecurityConfigState {
  passwordHash: string;
  passwordSalt: string;
  passwordVersion: number;
  sandboxLocked: boolean;
}

declare global {
  var __aveeranexSandboxSuperadminSecurity: SecurityConfigState | undefined;
}

function getSandboxSecurityState(): SecurityConfigState {
  if (!globalThis.__aveeranexSandboxSuperadminSecurity) {
    globalThis.__aveeranexSandboxSuperadminSecurity = {
      passwordHash: DEFAULT_SEED_HASH,
      passwordSalt: DEFAULT_SEED_SALT,
      passwordVersion: 1,
      sandboxLocked: false,
    };
  }
  return globalThis.__aveeranexSandboxSuperadminSecurity;
}

export function resetSandboxAdminSecurityStore(): void {
  globalThis.__aveeranexSandboxSuperadminSecurity = {
    passwordHash: DEFAULT_SEED_HASH,
    passwordSalt: DEFAULT_SEED_SALT,
    passwordVersion: 1,
    sandboxLocked: false,
  };
}

export function setSandboxSuperadminGateLockedForTests(locked: boolean): void {
  getSandboxSecurityState().sandboxLocked = locked;
}

export function setSandboxSuperadminGateLocked(locked: boolean): void {
  getSandboxSecurityState().sandboxLocked = locked;
}

export function normalizeEmail(email: string | null | undefined): string {
  return (email ?? "").trim().toLowerCase();
}

export function isSuperAdminAllowedEmail(
  email: string | null | undefined
): boolean {
  const normalized = normalizeEmail(email);
  return (SUPERADMIN_ALLOWED_EMAILS as readonly string[]).includes(normalized);
}

function hashPassword(password: string, salt: string): string {
  return crypto.scryptSync(password, salt, 64).toString("hex");
}

function safeHexEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "hex");
  const bufB = Buffer.from(b, "hex");
  if (bufA.length === 0 || bufA.length !== bufB.length) {
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
}

function getSigningSecret(): string {
  return (
    process.env.SUPERADMIN_SESSION_SECRET?.trim() ||
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
    "aveeranex-local-superadmin-gate-secret"
  );
}

function getServiceRoleClient() {
  const env = getSupabaseEnv();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!env || !serviceKey || serviceKey === "your-supabase-service-role-key") {
    return null;
  }
  return createClient<Database>(env.url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

async function loadCurrentConfig(): Promise<{
  passwordHash: string;
  passwordSalt: string;
  passwordVersion: number;
}> {
  if (!isSupabaseConfigured()) {
    const state = getSandboxSecurityState();
    return {
      passwordHash: state.passwordHash,
      passwordSalt: state.passwordSalt,
      passwordVersion: state.passwordVersion,
    };
  }

  const admin = getServiceRoleClient();
  if (!admin) {
    throw new Error(
      "SUPABASE_SERVICE_ROLE_KEY is required to verify Super Admin security configuration."
    );
  }

  const { data, error } = await admin
    .from("admin_security_config")
    .select("password_hash, password_salt, password_version")
    .eq("id", SUPERADMIN_CONFIG_ID)
    .maybeSingle();

  if (error) {
    throw new Error(
      `Failed to read Super Admin security configuration: ${error.message}`
    );
  }

  if (!data) {
    return {
      passwordHash: DEFAULT_SEED_HASH,
      passwordSalt: DEFAULT_SEED_SALT,
      passwordVersion: 1,
    };
  }

  return {
    passwordHash: data.password_hash,
    passwordSalt: data.password_salt,
    passwordVersion: data.password_version,
  };
}

export async function verifySuperadminPassword(
  password: string
): Promise<{ valid: boolean; passwordVersion: number }> {
  const cfg = await loadCurrentConfig();
  const candidateHash = hashPassword(password, cfg.passwordSalt);
  return {
    valid: safeHexEqual(candidateHash, cfg.passwordHash),
    passwordVersion: cfg.passwordVersion,
  };
}

export async function recordSecurityAuditLog(params: {
  actor: AdminActor;
  action: string;
  entityType: string;
  entityId: string;
  afterState?: Record<string, unknown> | null;
}): Promise<void> {
  if (!isSupabaseConfigured()) {
    return;
  }

  const admin = getServiceRoleClient();
  if (!admin) {
    return;
  }

  await admin.from("audit_logs").insert({
    actor_id: params.actor.userId,
    actor_role: params.actor.role,
    action: params.action,
    entity_type: params.entityType,
    entity_id: params.entityId,
    before_state: null,
    after_state: (params.afterState ?? null) as unknown as Json | null,
  });
}

export async function updateSuperadminPassword(params: {
  actor: AdminActor;
  currentPassword: string;
  newPassword: string;
}): Promise<{ passwordVersion: number }> {
  if (params.newPassword === params.currentPassword) {
    throw new Error(
      "New Super Admin password must be different from the current password."
    );
  }

  const check = await verifySuperadminPassword(params.currentPassword);
  if (!check.valid) {
    throw new Error("Current Super Admin password is incorrect.");
  }

  const nextSalt = crypto.randomBytes(16).toString("hex");
  const nextHash = hashPassword(params.newPassword, nextSalt);
  const nextVersion = check.passwordVersion + 1;

  if (!isSupabaseConfigured()) {
    const state = getSandboxSecurityState();
    state.passwordSalt = nextSalt;
    state.passwordHash = nextHash;
    state.passwordVersion = nextVersion;
    state.sandboxLocked = false;
    return { passwordVersion: nextVersion };
  }

  const admin = getServiceRoleClient();
  if (!admin) {
    throw new Error(
      "SUPABASE_SERVICE_ROLE_KEY is required to update the Super Admin password."
    );
  }

  const { error } = await admin.from("admin_security_config").upsert(
    {
      id: SUPERADMIN_CONFIG_ID,
      password_hash: nextHash,
      password_salt: nextSalt,
      password_version: nextVersion,
      updated_by: params.actor.userId,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "id" }
  );

  if (error) {
    throw new Error(`Unable to update Super Admin password: ${error.message}`);
  }

  await recordSecurityAuditLog({
    actor: params.actor,
    action: "superadmin.password.updated",
    entityType: "admin_security_config",
    entityId: SUPERADMIN_CONFIG_ID,
    afterState: { passwordVersion: nextVersion },
  });

  return { passwordVersion: nextVersion };
}

interface GateTokenPayload {
  uid: string;
  email: string;
  pv: number;
  exp: number;
}

export function createSuperadminGateToken(params: {
  userId: string;
  email: string;
  passwordVersion: number;
}): string {
  const payload: GateTokenPayload = {
    uid: params.userId,
    email: normalizeEmail(params.email),
    pv: params.passwordVersion,
    exp: Date.now() + GATE_TOKEN_TTL_MS,
  };
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url"
  );
  const sig = crypto
    .createHmac("sha256", getSigningSecret())
    .update(encoded)
    .digest("hex");
  return `${encoded}.${sig}`;
}

export function verifySuperadminGateToken(
  token: string,
  expectedUserId: string,
  expectedEmail: string,
  currentPasswordVersion: number
): boolean {
  const parts = token.split(".");
  if (parts.length !== 2) {
    return false;
  }
  const [encoded, sig] = parts;
  if (!encoded || !sig) {
    return false;
  }

  const expectedSig = crypto
    .createHmac("sha256", getSigningSecret())
    .update(encoded)
    .digest("hex");

  if (!safeHexEqual(sig, expectedSig)) {
    return false;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    ) as Partial<GateTokenPayload>;

    if (
      typeof parsed.uid !== "string" ||
      typeof parsed.email !== "string" ||
      typeof parsed.pv !== "number" ||
      typeof parsed.exp !== "number"
    ) {
      return false;
    }

    return (
      parsed.exp > Date.now() &&
      parsed.uid === expectedUserId &&
      normalizeEmail(parsed.email) === normalizeEmail(expectedEmail) &&
      parsed.pv === currentPasswordVersion
    );
  } catch {
    return false;
  }
}

export async function isSuperadminGateUnlocked(
  actor: AdminActor
): Promise<boolean> {
  if (actor.isSandbox) {
    return !getSandboxSecurityState().sandboxLocked;
  }

  if (!isSuperAdminAllowedEmail(actor.email)) {
    return false;
  }

  let cookieValue: string | undefined;
  try {
    const cookieStore = await cookies();
    cookieValue = cookieStore.get(SUPERADMIN_GATE_COOKIE)?.value;
  } catch {
    return false;
  }

  if (!cookieValue) {
    return false;
  }

  try {
    const cfg = await loadCurrentConfig();
    return verifySuperadminGateToken(
      cookieValue,
      actor.userId,
      actor.email,
      cfg.passwordVersion
    );
  } catch {
    return false;
  }
}
