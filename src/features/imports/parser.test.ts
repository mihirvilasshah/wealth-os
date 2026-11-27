import { describe, expect, it } from "vitest";
import { strToU8, zipSync } from "fflate";
import { mappedDate, parseSpreadsheet } from "./parser";

function workbook(sheet: string, extra: Record<string, Uint8Array> = {}) {
  return zipSync({
    "xl/workbook.xml": strToU8('<workbook><sheets><sheet r:id="r1"/></sheets></workbook>'),
    "xl/_rels/workbook.xml.rels": strToU8('<Relationships><Relationship Id="r1" Target="worksheets/sheet1.xml"/></Relationships>'),
    "xl/worksheets/sheet1.xml": strToU8(sheet), ...extra
  });
}
describe("bounded values-only spreadsheet parsing", () => {
  it("preserves long decimal text, quoted CSV fields and editable empty cells", () => {
    const grid = parseSpreadsheet(strToU8('\ufeffamount,source,quantity\r\n9007199254740993.123456789012345678,"Evidence, verified",0.000000000000000001\r\n'), "source.csv");
    expect(grid.rows[0]).toEqual(["9007199254740993.123456789012345678", "Evidence, verified", "0.000000000000000001"]);
    expect(() => parseSpreadsheet(strToU8("amount,amount\n1,2"), "source.csv")).toThrow("unique");
    expect(() => parseSpreadsheet(strToU8("amount\n1,2"), "source.csv")).toThrow("CSV");
    expect(() => parseSpreadsheet(strToU8(`amount\n${"1\n".repeat(201)}`), "source.csv")).toThrow("200");
  });
  it("reads XLSX shared/rich strings and raw numeric XML without binary float conversion", () => {
    const bytes = workbook('<worksheet><sheetData><row><c r="A1" t="s"><v>0</v></c><c r="B1" t="inlineStr"><is><t>quantity</t></is></c></row><row><c r="A2"><v>9007199254740993.123456789012345678</v></c><c r="B2"><v>0.000000000000000001</v></c></row></sheetData></worksheet>', {
      "xl/sharedStrings.xml": strToU8("<sst><si><r><t>am</t></r><r><t>ount</t></r></si></sst>")
    });
    expect(parseSpreadsheet(bytes, "source.xlsx").rows[0]).toEqual(["9007199254740993.123456789012345678", "0.000000000000000001"]);
  });
  it("rejects formulas, entities, path references and compressed expansion beyond limits", () => {
    expect(() => parseSpreadsheet(workbook('<worksheet><sheetData><row><c r="A1"><f>SUM(1,2)</f><v>3</v></c></row></sheetData></worksheet>'), "source.xlsx")).toThrow("Formula");
    expect(() => parseSpreadsheet(workbook('<!DOCTYPE worksheet [<!ENTITY x "x">]><worksheet/>'), "source.xlsx")).toThrow("XML");
    const unsafe = workbook("<worksheet/>", { "xl/_rels/workbook.xml.rels": strToU8('<Relationships><Relationship Id="r1" Target="../../secret.xml"/></Relationships>') });
    expect(() => parseSpreadsheet(unsafe, "source.xlsx")).toThrow("Unsafe");
    expect(() => parseSpreadsheet(workbook("<worksheet/>", { "bomb.bin": new Uint8Array(21 * 1024 * 1024) }), "source.xlsx")).toThrow("decompression");
  });
  it("handles Excel date systems without accepting its fictitious leap day", () => {
    expect(mappedDate("61", "1900")).toBe("1900-03-01");
    expect(mappedDate("59", "1900")).toBe("1900-02-28");
    expect(mappedDate("1", "1904")).toBe("1904-01-02");
    expect(mappedDate("2021-01-01", "1900")).toBe("2021-01-01");
    expect(() => mappedDate("60", "1900")).toThrow("Invalid Excel date");
  });
});
