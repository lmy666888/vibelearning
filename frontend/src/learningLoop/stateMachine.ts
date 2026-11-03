/** Portable transition labels only; transitions do not grade or certify completion. */
export type LoopState='Exploring'|'Asking'|'Explaining'|'ResourcesAvailable'|'WatchingOrNavigating'|'ReadyToPractice'|'Practicing'|'Reassessing'|'Completed'|'NeedsReview'|'Unavailable';
export type LoopEvent='ask'|'explain'|'resources'|'navigate'|'return'|'practice'|'reassess'|'correct'|'review'|'unavailable'|'cancel';
const transitions:Partial<Record<LoopState,Partial<Record<LoopEvent,LoopState>>>>={
 Exploring:{ask:'Asking'},Asking:{explain:'Explaining',cancel:'Exploring',unavailable:'Unavailable'},Explaining:{resources:'ResourcesAvailable',unavailable:'Unavailable',cancel:'Exploring'},
 ResourcesAvailable:{navigate:'WatchingOrNavigating',practice:'Practicing',reassess:'Reassessing'},WatchingOrNavigating:{practice:'Practicing',reassess:'Reassessing',return:'ReadyToPractice',cancel:'ReadyToPractice'},
 ReadyToPractice:{resources:'ResourcesAvailable',practice:'Practicing',navigate:'WatchingOrNavigating',reassess:'Reassessing'},Practicing:{return:'ReadyToPractice',reassess:'Reassessing'},
 Reassessing:{resources:'ResourcesAvailable',correct:'Completed',review:'NeedsReview',return:'ReadyToPractice'},Completed:{resources:'ResourcesAvailable',review:'NeedsReview',practice:'Practicing',reassess:'Reassessing'},NeedsReview:{practice:'Practicing',resources:'ResourcesAvailable',reassess:'Reassessing'},Unavailable:{ask:'Asking',practice:'Practicing'}
};
export function transition(state:LoopState,event:LoopEvent):LoopState{return transitions[state]?.[event]??state;}
