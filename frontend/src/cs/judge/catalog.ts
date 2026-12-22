import definitions from '../../../../shared/cs/problems.json' with {type:'json'};
import type {CodingProblem,ProblemId} from './contracts';
// Public educational metadata only; hidden cases are never imported from backend/.
export const codingProblems=definitions as CodingProblem[];
export function codingProblem(id:ProblemId):CodingProblem {const p=codingProblems.find(p=>p.id===id);if(!p)throw new Error('Unsupported coding problem.');return p;}
