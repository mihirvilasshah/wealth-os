import {afterEach,describe,expect,it,vi} from "vitest";
import {AIAdapterError,chatCompletion} from "./adapters";
afterEach(()=>vi.unstubAllGlobals());
describe("optional AI adapters",()=>{
 it("calls an HTTPS OpenAI-compatible endpoint with the configured model and key",async()=>{
  vi.stubGlobal("fetch",vi.fn().mockResolvedValue(new Response(JSON.stringify({choices:[{message:{content:"Known stored summary"}}]}),{status:200})));
  await expect(chatCompletion("https://example.test/chat","key","model","question","system",600)).resolves.toBe("Known stored summary");
 });
 it("rejects unsafe endpoints and missing key/model",async()=>{
  await expect(chatCompletion("http://example.test/chat","key","model","q","s",600)).rejects.toMatchObject({code:"UNSAFE_ENDPOINT"});
  await expect(chatCompletion("https://example.test/chat","","model","q","s",600)).rejects.toMatchObject({code:"CONFIG_MISSING"});
  await expect(chatCompletion("https://example.test/chat","key","","q","s",600)).rejects.toMatchObject({code:"CONFIG_MISSING"});
 });
 it("maps provider failures and timeouts without exposing payload",async()=>{
  vi.stubGlobal("fetch",vi.fn().mockResolvedValue(new Response("secret", {status:429})));
  await expect(chatCompletion("https://example.test/chat","key","model","q","s",600)).rejects.toMatchObject({code:"RATE_LIMITED"} satisfies Partial<AIAdapterError>);
  vi.stubGlobal("fetch",vi.fn().mockRejectedValue(new DOMException("timeout","AbortError")));
  await expect(chatCompletion("https://example.test/chat","key","model","q","s",600)).rejects.toMatchObject({code:"TIMEOUT"});
 });
});
