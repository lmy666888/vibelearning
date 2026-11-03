import {t,l} from '../i18n/index';
import {Component,type ReactNode} from 'react';
import {reportClientError} from '../services/telemetry';
export class RuntimeBoundary extends Component<{children:ReactNode},{failed:boolean}>{
 state={failed:false};static getDerivedStateFromError(){return {failed:true};}
 componentDidCatch(){reportClientError('runtime');}
 render(){return this.state.failed?<main role="alert"><h1>{l(t("common:experiment_needs_recovery"))}</h1><p>{l(t("common:reload_your_saved_setup_playback_restores_paused"))}</p><button onClick={()=>window.location.reload()}>{l(t("common:reload"))}</button></main>:this.props.children;}
}
