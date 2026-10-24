// @vitest-environment jsdom
import {cleanup,render,screen,within} from "@testing-library/react";
import {afterEach,describe,expect,it} from "vitest";
import type {PublishedPrice} from "@/lib/price-model";
import {PriceLine} from "./PriceLine";

const rate=(patch:Partial<PublishedPrice>):PublishedPrice=>({target:"stay",amount:60,currency:"USD",chargingUnit:"per night",inclusions:[],...patch});
afterEach(cleanup);

describe("price tag",()=>{
  it("asks guests to get in touch when no rate is published",()=>{
    render(<PriceLine rates={[]}/>);
    expect(screen.getByText("Contact us for current rates.")).toBeTruthy();
  });
  it("keeps the single large price for one unnamed rate",()=>{
    const {container}=render(<PriceLine rates={[rate({amount:200000,currency:"LKR",chargingUnit:"per person",inclusions:["Breakfast"]})]}/>);
    expect(container.querySelector(".price-line__amount")?.textContent).toBe("200,000");
    expect(container.querySelector(".price-line__rates")).toBeNull();
    expect(screen.getByText("Includes: Breakfast.")).toBeTruthy();
  });
  it("lists every rate with its name, amount, currency and unit",()=>{
    render(<PriceLine rates={[rate({_id:"main"}),rate({_id:"single",rateName:"One person",amount:35,chargingUnit:"per person per night"}),rate({_id:"child",rateName:"Child (under 12)",amount:25,inclusions:["Meals"]})]}/>);
    expect(screen.getByText("CURRENT RATES")).toBeTruthy();
    const rows=screen.getAllByRole("listitem");
    expect(rows.map(row=>row.querySelector(".price-line__rate-name")?.textContent)).toEqual(["Standard rate","One person","Child (under 12)"]);
    expect(within(rows[1]).getByText("35")).toBeTruthy();
    expect(within(rows[1]).getByText("per person per night")).toBeTruthy();
    expect(within(rows[2]).getByText("Includes: Meals.")).toBeTruthy();
  });
  it("uses the list for a single named rate so its name is shown",()=>{
    render(<PriceLine rates={[rate({rateName:"Whole room"})]}/>);
    expect(screen.getByText("CURRENT RATE")).toBeTruthy();
    expect(screen.getByText("Whole room")).toBeTruthy();
  });
});
