import { MongoClient, type Db } from "mongodb";
import { randomUUID } from "crypto";
import dns from "dns";

const uri = process.env.MONGODB_URI || process.env.DATABASE_URL || "";
const dbName = process.env.MONGODB_DB || "aurelia";

function ensureWorkingDnsForSrv(connectionUri: string) {
  if (!connectionUri.startsWith("mongodb+srv://")) return;
  try {
    const servers = dns.getServers();
    if (
      servers.length === 0 ||
      servers.some((s) => s === "127.0.0.1" || s === "::1" || s.startsWith("fec0:"))
    ) {
      dns.setServers(["8.8.8.8", "1.1.1.1"]);
    }
  } catch {
    // ignore
  }
}

ensureWorkingDnsForSrv(uri);

declare global {
  var __mongoClientPromise: Promise<MongoClient> | undefined;
}

let clientPromise: Promise<MongoClient> | null = null;

async function connectWithRetry(connectionUri: string): Promise<MongoClient> {
  ensureWorkingDnsForSrv(connectionUri);
  try {
    return await new MongoClient(connectionUri).connect();
  } catch (err) {
    const msg = err instanceof Error ? err.message : "";
    if (msg.includes("querySrv") && connectionUri.startsWith("mongodb+srv://")) {
      dns.setServers(["8.8.8.8", "1.1.1.1"]);
      return await new MongoClient(connectionUri).connect();
    }
    throw err;
  }
}

function getClientPromise(): Promise<MongoClient> {
  const activeUri = process.env.MONGODB_URI || process.env.DATABASE_URL || uri;
  if (!activeUri) throw new Error("MONGODB_URI is not configured");
  if (process.env.NODE_ENV === "development") {
    if (!global.__mongoClientPromise) {
      global.__mongoClientPromise = connectWithRetry(activeUri);
    }
    return global.__mongoClientPromise;
  }
  if (!clientPromise) clientPromise = connectWithRetry(activeUri);
  return clientPromise;
}

export async function getDb(): Promise<Db> {
  const client = await getClientPromise();
  return client.db(dbName);
}

export function isDatabaseConfigured(): boolean {
  return Boolean(uri && (uri.startsWith("mongodb://") || uri.startsWith("mongodb+srv://")));
}

export function newId(): string {
  return randomUUID();
}

export function now(): Date {
  return new Date();
}

export function asStringId(value: unknown): string {
  return typeof value === "string" ? value : String(value ?? "");
}

export type Doc<T extends Record<string, unknown>> = T & { _id: string };

export function stripMongoId<T extends Record<string, unknown>>(doc: T & { _id?: string }): T & { id: string } {
  const { _id, ...rest } = doc;
  return { id: _id ?? "", ...(rest as T) };
}

export function clean<T>(value: T): T {
  if (Array.isArray(value)) return value.map(clean) as T;
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v === undefined) continue;
      out[k] = clean(v);
    }
    return out as T;
  }
  return value;
}

