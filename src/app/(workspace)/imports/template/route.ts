import { requireAssuredUser } from "@/lib/auth";

export async function GET() {
  await requireAssuredUser();
  return new Response("externalId,date,kind,accountId,instrumentId,toAccountId,quantity,amount,fee,receiveAmount,feeQuantity,reversesId\r\n", {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="wealthos-transactions.csv"', "Cache-Control": "no-store" }
  });
}
