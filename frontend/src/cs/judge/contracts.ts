export type ProblemId='reverse-linked-list'|'tree-preorder'|'tree-inorder'|'tree-postorder'|'min-heap';
export type Verdict='ACCEPTED'|'WRONG_ANSWER'|'TIME_LIMIT_EXCEEDED'|'MEMORY_LIMIT_EXCEEDED'|'RUNTIME_ERROR'|'COMPILATION_ERROR'|'INVALID_SUBMISSION'|'INTERNAL_ERROR';
export interface CodingProblem {id:ProblemId;version:'1';algorithmId:string;title:string;difficulty:string;description:string;signature:string;starterCode:string;supportedLanguages:string[];constraints:string;examples:{input:(number|null)[];expected:number[]}[]}
export const runtimeStates=['disabled','invalid_configuration','configured','verification_required','checking','unreachable','incompatible','smoke_failed','result_unverified','ready','stale'] as const;
export type RuntimeStatus=typeof runtimeStates[number];
export interface RuntimeReadiness {status:RuntimeStatus;configured:boolean;reachable:boolean;smokePassed:boolean;isolationAttested:boolean;ready:boolean;checkedAt:string|null;expiresInSeconds:number;retryAfterSeconds:number}
export interface Capability {schemaVersion:1;executionEnabled:boolean;language:'python3';status:string;message:string;readiness?:RuntimeReadiness}
export interface CaseResult {caseIndex:number;verdict:Verdict;input:(number|null)[];expected:number[];actual:number[]|null;stdout:string;diagnostic:string;durationMs:number|null;memoryKb:number|null}
export interface SubmissionResult {schemaVersion:1;submissionId:string;problemId:ProblemId;problemVersion:'1';mode:'run'|'submit';state:'QUEUED'|'RUNNING'|'COMPLETED'|'CANCELLED';verdict:Verdict|null;passed:number;total:number;cases:CaseResult[];diagnostic:string;durationMs:number|null}
