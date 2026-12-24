export interface UxIssue {type:string;sel:string;text:string;detail:string;shell:boolean;box:[number,number,number,number]|null}
export interface InspectOptions {touch:boolean;phone:boolean;contrast:boolean;terms:{id:string;pattern:string}[]}
export function inspect(options:InspectOptions):UxIssue[];
export function mark(issues:UxIssue[]):void;
export function unmark():void;
