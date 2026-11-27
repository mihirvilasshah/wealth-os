import { z } from "zod";
import { D } from "@/lib/finance/returns";
import { dateSchema } from "@/features/portfolio/validation";

export const decimal = z.string().regex(/^\d{1,18}(\.\d{1,18})?$/, "Use a bounded non-negative decimal string.");
const signedDecimal = z.string().regex(/^-?\d{1,18}(\.\d{1,18})?$/, "Use a bounded decimal string.");
export const currency = z.string().regex(/^[A-Z]{3}$/, "Use a three-letter uppercase currency code.");
export const eventSchema = z.object({
  accountId: z.uuid(), instrumentId: z.union([z.uuid(), z.literal("")]).default(""),
  toAccountId: z.union([z.uuid(), z.literal("")]).default(""),
  kind: z.enum(["deposit", "withdrawal", "buy", "sell", "dividend", "interest", "fee", "transfer", "cash_transfer", "fx", "split", "void"]),
  date: dateSchema, externalId: z.string().trim().min(1).max(160),
  quantity: signedDecimal.default("0"), amount: decimal.default("0"), fee: decimal.default("0"),
  receiveAmount: decimal.default("0"), feeQuantity: decimal.default("0"),
  reversesId: z.union([z.uuid(), z.literal("")]).default(""),
  source: z.string().trim().min(1).max(120)
}).superRefine((e, ctx) => {
  if (!signedDecimal.safeParse(e.quantity).success || ![e.amount, e.fee, e.receiveAmount, e.feeQuantity].every((v) => decimal.safeParse(v).success)) return;
  const needsInstrument = ["buy", "sell", "transfer", "split"].includes(e.kind);
  const destination = ["transfer", "cash_transfer", "fx"].includes(e.kind);
  const q = new D(e.quantity), amount = new D(e.amount), fee = new D(e.fee);
  const fail = (message: string) => ctx.addIssue({ code: "custom", message });
  if (needsInstrument !== !!e.instrumentId && e.kind !== "dividend") fail("Instrument does not match the event type.");
  if (destination !== !!e.toAccountId || e.toAccountId === e.accountId) fail("Select a different destination only for transfers/FX.");
  if (["buy", "sell", "transfer"].includes(e.kind) && q.lte(0)) fail("Quantity must be positive.");
  if (e.kind === "split" && q.isZero()) fail("A split requires a signed non-zero unit adjustment.");
  if (!needsInstrument && !q.isZero()) fail("Unexpected quantity for this event.");
  if (!["transfer", "split", "void"].includes(e.kind) && amount.lte(0)) fail("Amount must be positive.");
  if (["transfer", "split", "void"].includes(e.kind) && !amount.isZero()) fail("This event has no cash amount.");
  if (["deposit", "withdrawal", "fee", "split", "void"].includes(e.kind) && !fee.isZero()) fail("Record this fee separately.");
  if (["sell", "dividend", "interest"].includes(e.kind) && fee.gt(amount)) fail("Fee exceeds proceeds.");
  if ((e.kind === "fx" && new D(e.receiveAmount).lte(0)) || (e.kind !== "fx" && !new D(e.receiveAmount).isZero())) fail("FX receipt does not match event type.");
  if (e.kind !== "transfer" && !new D(e.feeQuantity).isZero()) fail("Network-fee units apply only to security transfers.");
  if ((e.kind === "void") !== !!e.reversesId) fail("A void correction must reference an original event.");
});
export type LedgerEvent = z.infer<typeof eventSchema> & { id: string; seq: number };
export type Account = { id: string; name: string; platform: string; currency: string; replacesAssetId: string | null };
export type Instrument = { id: string; identifier: string; name: string; categoryId: string; currency: string };
export type Price = { instrumentId: string; date: string; price: string; source: string };
export type FxRate = { currency: string; date: string; rate: string; source: string };
export type LedgerData = { accounts: Account[]; instruments: Instrument[]; events: LedgerEvent[]; prices: Price[]; rates: FxRate[] };
