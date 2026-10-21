"use client";

import { NextStudio } from "next-sanity/studio";
import config from "../../sanity.config";

export function StudioClient() { return <div className="studio-root"><NextStudio config={config}/></div>; }
