// The isolated frame and its blob Worker inherit this policy. Not a production sandbox.
export function practicePolicy(origin:string){return `default-src 'none'; script-src ${origin}/practice-runtime/ 'wasm-unsafe-eval'; connect-src ${origin}/practice-runtime/; worker-src blob:; frame-ancestors 'self'; base-uri 'none'; form-action 'none'`;}
/**
 * The static site's version. Firefox checks modules imported inside a Worker against worker-src, so the runtime's own
 * folder is allowed there too. The nginx files of the full site still use `practicePolicy`, where Firefox cannot run Python.
 */
export function staticPracticePolicy(origin:string){return practicePolicy(origin).replace('worker-src blob:',`worker-src blob: ${origin}/practice-runtime/`);}
