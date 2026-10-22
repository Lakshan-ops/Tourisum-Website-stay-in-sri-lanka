// @vitest-environment jsdom
import {act} from "react";
import {hydrateRoot, type Root} from "react-dom/client";
import {renderToString} from "react-dom/server";
import {afterEach,beforeEach,describe,expect,it,vi} from "vitest";
import RootLayout from "./layout";

vi.mock("next/font/local",()=>({default:({variable}:{variable:string})=>({variable})}));

let root:Root|undefined;
let errors:ReturnType<typeof vi.spyOn>;
const page=()=> <RootLayout><main>Hydration fixture</main></RootLayout>;

beforeEach(()=>{
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT",true);
  errors=vi.spyOn(console,"error").mockImplementation(()=>{});
  document.open();
  document.write(`<!DOCTYPE html>${renderToString(page())}`);
  document.close();
});
afterEach(async()=>{
  if(root)await act(async()=>root?.unmount());
  root=undefined;vi.restoreAllMocks();vi.unstubAllGlobals();
});
function hydrationWarnings(){return errors.mock.calls.filter((args:unknown[])=>String(args[0]).includes("A tree hydrated"));}

describe("root layout hydration with extension attributes",()=>{
  it("tolerates the Grammarly body attributes from the reported error",async()=>{
    document.body.setAttribute("data-new-gr-c-s-check-loaded","14.1339.0");
    document.body.setAttribute("data-gr-ext-installed","");
    await act(async()=>{root=hydrateRoot(document,page());});
    expect(hydrationWarnings()).toHaveLength(0);
    expect(document.querySelector("main")?.textContent).toBe("Hydration fixture");
  });
  it("continues to report unexpected attributes inside page content",async()=>{
    document.querySelector("main")!.setAttribute("data-unexpected","mismatch");
    await act(async()=>{root=hydrateRoot(document,page());});
    expect(hydrationWarnings()).toHaveLength(1);
    expect(JSON.stringify(hydrationWarnings())).toContain("data-unexpected");
  });
});
