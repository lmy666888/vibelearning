import {validateCatalog,DomainContractError} from './validation';
export function createSubjectRegistry(input:unknown){
 const catalog=validateCatalog(input),index=new Map(catalog.subjects.map(s=>[s.id,s]));
 return Object.freeze({catalog,get(id:unknown){if(typeof id!=='string'||!index.has(id))throw new DomainContractError('unknown_subject');return index.get(id)!;},available(){return catalog.subjects.filter(s=>s.availability==='implemented'&&s.clients.web==='implemented');}});
}
