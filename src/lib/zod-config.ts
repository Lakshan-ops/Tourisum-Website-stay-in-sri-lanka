import { config } from "zod";

// Zod probes for eval with new Function("") to compile faster validators; jitless skips the probe,
// so the Content-Security-Policy can keep 'unsafe-eval' out of script-src. These schemas are small, so speed is unchanged in practice.
// Modules import this before defining schemas; it sets the option only, so zod stays tree-shaken.
config({ jitless: true });
