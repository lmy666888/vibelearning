import {l,languageMismatch,useLocale} from './index';
import type {Language} from '../stores/languageStore';
/** Original model prose remains visible. This does not attest scientific correctness. */
export function GeneratedLanguageNotice({text,requestedLocale}:{text:string;requestedLocale?:Language}) {
 const language=useLocale();
 if(requestedLocale&&requestedLocale!==language)return <p role="status" className="language-notice">{l('Existing lesson keeps its original language and progress. Generate a new lesson if you want translated guidance.')}</p>;
 return languageMismatch(text,language)?<p role="status" className="language-notice">{l('Language mismatch: content is shown in its original language. Regenerate to use your current preference. Language detection is heuristic, not verification.')}</p>:null;
}
