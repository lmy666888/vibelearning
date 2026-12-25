import type {ReactNode} from 'react';
/** Unit text is plain. `Backticks` mark code; nothing is ever read as HTML. */
export const rich=(text:string):ReactNode=>text.includes('`')?text.split('`').map((part,i)=>i%2?<code key={i}>{part}</code>:part):text;
/** The same text where no markup is possible, for example in a quotation or a label. */
export const unmarked=(text:string)=>text.replaceAll('`','');
