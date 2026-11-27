import { parse, CsvError } from "csv-parse/sync";
import { unzipSync, strFromU8 } from "fflate";
import { XMLParser, XMLValidator } from "fast-xml-parser";
import { z } from "zod";
import { D } from "@/lib/finance/returns";
import { eventSchema, type LedgerEvent } from "@/features/ledger/schema";

export class SpreadsheetError extends Error {}
export type Grid = { headers: string[]; rows: string[][]; dateSystem: "1900" | "1904" };
function reject(message: string): never { throw new SpreadsheetError(message); }
const xmlParser = new XMLParser({
  ignoreAttributes: false, parseTagValue: false, parseAttributeValue: false,
  isArray: (name: string) => ["row", "c", "si", "r", "sheet", "Relationship"].includes(name)
});
const xml = (value: string): unknown => {
  if (/<!DOCTYPE|<!ENTITY/i.test(value) || XMLValidator.validate(value) !== true) reject("Unsupported or invalid XML.");
  return xmlParser.parse(value);
};
const xmlText = z.union([z.string(), z.object({ "#text": z.string() })]).transform((v) => typeof v === "string" ? v : v["#text"]);
const richString = z.object({ t: xmlText.optional(), r: z.array(z.object({ t: xmlText })).optional() });

function xlsx(bytes: Uint8Array): Grid {
  let expanded = 0, entries = 0;
  let files: ReturnType<typeof unzipSync>;
  try {
    files = unzipSync(bytes, { filter: (file) => {
      expanded += file.originalSize;
      if (++entries > 100 || expanded > 20 * 1024 * 1024) reject("XLSX exceeds decompression limits.");
      return /^(xl\/(workbook\.xml|_rels\/workbook\.xml\.rels|sharedStrings\.xml|worksheets\/[^/]+\.xml))$/.test(file.name);
    } });
  } catch (error) {
    if (error instanceof SpreadsheetError) throw error;
    if (error instanceof Error && "code" in error && typeof error.code === "number") reject("Invalid or encrypted XLSX archive.");
    throw error;
  }
  const read = (name: string) => files[name] ? xml(strFromU8(files[name])) : reject("Required XLSX structure is missing.");
  const book = z.object({ workbook: z.object({
    workbookPr: z.object({ "@_date1904": z.string().optional() }).optional(),
    sheets: z.object({ sheet: z.array(z.object({ "@_r:id": z.string() })).min(1) })
  }) }).safeParse(read("xl/workbook.xml"));
  const relationships = z.object({ Relationships: z.object({ Relationship: z.array(z.object({
    "@_Id": z.string(), "@_Target": z.string(), "@_TargetMode": z.string().optional()
  })) }) }).safeParse(read("xl/_rels/workbook.xml.rels"));
  if (!book.success || !relationships.success) reject("Unsupported workbook relationships.");
  const link = relationships.data.Relationships.Relationship.find((r) => r["@_Id"] === book.data.workbook.sheets.sheet[0]["@_r:id"]);
  if (!link || link["@_TargetMode"] === "External") reject("External worksheet references are not supported.");
  const target = link["@_Target"].replace(/^\/?xl\//, "");
  if (!/^worksheets\/[A-Za-z0-9_.-]+\.xml$/.test(target)) reject("Unsafe worksheet path.");
  let strings: string[] = [];
  if (files["xl/sharedStrings.xml"]) {
    const shared = z.object({ sst: z.object({ si: z.array(richString).max(20000) }) }).safeParse(read("xl/sharedStrings.xml"));
    if (!shared.success) reject("Unsupported shared strings.");
    strings = shared.data.sst.si.map((s) => s.t ?? s.r?.map((r) => r.t).join("") ?? "");
  }
  const sheet = z.object({ worksheet: z.object({ sheetData: z.object({ row: z.array(z.object({
    c: z.array(z.object({ "@_r": z.string(), "@_t": z.string().optional(), v: z.string().optional(), is: richString.optional(), f: z.unknown().optional() })).max(50).optional()
  })).max(201) }) }) }).safeParse(read(`xl/${target}`));
  if (!sheet.success) reject("Use a single header row and at most 200 data rows / 50 columns.");
  const rows = sheet.data.worksheet.sheetData.row.map((r) => {
    const values: string[] = [];
    for (const cell of r.c ?? []) {
      if (cell.f !== undefined) reject("Formula cells are not imported; export values-only first.");
      const letters = /^([A-Z]+)[1-9][0-9]*$/.exec(cell["@_r"])?.[1];
      if (!letters) reject("Invalid cell reference.");
      const index = [...letters].reduce((v, c) => v * 26 + c.charCodeAt(0) - 64, 0) - 1;
      if (index >= 50) reject("Too many worksheet columns.");
      let value = cell.v ?? cell.is?.t ?? cell.is?.r?.map((part) => part.t).join("") ?? "";
      if (cell["@_t"] === "s") {
        if (!/^\d+$/.test(value) || strings[Number(value)] === undefined) reject("Invalid shared-string reference.");
        value = strings[Number(value)];
      }
      values[index] = value;
    }
    return Array.from({ length: values.length }, (_, i) => values[i] ?? "");
  });
  return grid(rows, ["1", "true"].includes(book.data.workbook.workbookPr?.["@_date1904"] ?? "") ? "1904" : "1900");
}

function grid(input: string[][], dateSystem: Grid["dateSystem"]): Grid {
  const rows = input.filter((row) => row.some((v) => v.trim() !== ""));
  if (rows.length < 2 || rows.length > 201) reject("Provide a header plus 1-200 non-empty data rows.");
  const headers = rows[0].map((s) => s.trim());
  if (!headers.length || headers.length > 50 || headers.some((s) => !s) || new Set(headers).size !== headers.length) reject("Headers must be non-empty and unique (at most 50).");
  if (rows.some((r) => r.length > headers.length || r.some((s) => s.length > 1024))) reject("Row width or cell length exceeds limits.");
  return { headers, rows: rows.slice(1).map((r) => headers.map((_, i) => r[i] ?? "")), dateSystem };
}
export function parseSpreadsheet(bytes: Uint8Array, filename: string): Grid {
  if (!bytes.length || bytes.length > 2 * 1024 * 1024) reject("File must be between 1 byte and 2 MB.");
  if (/\.xlsx$/i.test(filename)) return xlsx(bytes);
  if (!/\.csv$/i.test(filename)) reject("Only CSV and XLSX are supported in this phase.");
  let rows: unknown;
  try {
    rows = parse(strFromU8(bytes), { bom: true, skip_empty_lines: true, max_record_size: 65536, cast: false });
  } catch (error) {
    if (error instanceof CsvError) reject("Invalid comma-separated CSV structure.");
    throw error;
  }
  const parsed = z.array(z.array(z.string())).safeParse(rows);
  if (!parsed.success) reject("CSV cells must be text.");
  return grid(parsed.data, "1900");
}
export function mappedDate(value: string, system: Grid["dateSystem"]) {
  if (!/^\d+(\.\d+)?$/.test(value)) return value;
  const serial = Math.floor(Number(value));
  if (serial < 1 || serial > 2958465 || (system === "1900" && serial === 60)) reject("Invalid Excel date serial.");
  const epoch = system === "1904" ? Date.UTC(1904, 0, 1) : Date.UTC(1899, 11, serial < 60 ? 31 : 30);
  return new Date(epoch + serial * 86400000).toISOString().slice(0, 10);
}
export function eventFingerprint(event: z.infer<typeof eventSchema> | LedgerEvent) {
  return JSON.stringify([
    event.accountId, event.kind, event.date, event.instrumentId, event.toAccountId, event.reversesId,
    ...[event.quantity, event.amount, event.fee, event.receiveAmount, event.feeQuantity].map((s) => new D(s).toString())
  ]);
}
