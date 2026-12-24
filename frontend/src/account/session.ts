import {accountStore,refreshAccount} from './state';
/** Finds out who is signed in and keeps it current. One place for the whole site, whether or not the account menu is on screen. */
export function installAccountSession():()=>void{
 const auth=new URLSearchParams(location.search).get('auth');
 if(auth==='denied')accountStore.setState({state:'not-invited'});else if(auth==='unavailable')accountStore.setState({state:'unavailable'});else void refreshAccount();
 const online=()=>void refreshAccount(),offline=()=>accountStore.setState({state:'offline'});
 window.addEventListener('online',online);window.addEventListener('offline',offline);
 return()=>{window.removeEventListener('online',online);window.removeEventListener('offline',offline);};
}
