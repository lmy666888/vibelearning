// The isolated frame and its blob Worker inherit this policy. Not a production sandbox.
export function practicePolicy(origin:string){return `default-src 'none'; script-src ${origin}/practice-runtime/ 'wasm-unsafe-eval'; connect-src ${origin}/practice-runtime/; worker-src blob:; frame-ancestors 'self'; base-uri 'none'; form-action 'none'`;}
