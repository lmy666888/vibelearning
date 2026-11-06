import type {AnchorHTMLAttributes,MouseEvent} from 'react';
/** Same-document internal navigation, retaining native modified-click and external-link behavior. */
export function LearningLink({onClick,href,...props}:AnchorHTMLAttributes<HTMLAnchorElement>){
 function visit(event:MouseEvent<HTMLAnchorElement>){onClick?.(event);if(event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||props.target&&props.target!=='_self'||props.download!==undefined||!href)return;const url=new URL(href,location.href);if(url.origin!==location.origin||url.pathname!==location.pathname)return;event.preventDefault();history.pushState(null,'',url);dispatchEvent(new PopStateEvent('popstate'));}
 return <a {...props} href={href} onClick={visit}/>;
}
