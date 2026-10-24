import type { Metadata } from "next";
import Link from "next/link";
import { StudioClient } from "@/components/StudioClient";

export const metadata:Metadata={title:"Private website editor",robots:{index:false,follow:false}};

export default function StudioPage() {
  if(!process.env.NEXT_PUBLIC_SANITY_PROJECT_ID) return <main className="studio-setup"><span className="eyebrow">PRIVATE WEBSITE EDITOR / SETUP REQUIRED</span><h1>Connect the editor.</h1><p>The website prices, stay details and publishing workflow are ready. Add the Sanity project ID and dataset to the local environment to enable the managed sign-in and editing interface.</p><p>There is no demo login. Setup, permissions, plan requirements, and the client price guide are documented in <code>docs/PRICE_EDITOR.md</code>.</p><Link className="button" href="/">Return to the website <span aria-hidden="true">↗</span></Link></main>;
  return <StudioClient/>;
}
