import {GeneratedLanguageNotice} from '../../i18n/GeneratedLanguageNotice';
import {t,l,useLocale,errorText} from '../../i18n/index';
import { PhysicsPreviewTable } from './PhysicsPreviewTable';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useSimulationStore } from '../../stores/simulationStore';
import { capturePlanRequest, planAction, planIsCurrent, type PlanRequest, type PlanResult } from '../../services/actions';
import { TutorRequestError } from '../../services/tutor';
export function ExperimentActionForm() {useLocale();
  const [instruction, setInstruction] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<PlanResult | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [stale, setStale] = useState(false);
  const captured = useRef<PlanRequest | null>(null);
  const pending = useRef<AbortController | null>(null);
  useEffect(() => {
    const unsubscribe = useSimulationStore.subscribe(state => {
      if (captured.current) setStale(!planIsCurrent(captured.current, state));
    });
    return () => { unsubscribe(); pending.current?.abort(); pending.current = null; };
  }, []);
  async function submit(event?: FormEvent) {
    event?.preventDefault();
    if (pending.current) return;
    let request: PlanRequest;
    try { request = capturePlanRequest(instruction, useSimulationStore.getState()); }
    catch { setError('Enter an instruction between 1 and 2000 characters.'); return; }
    const controller = new AbortController(); pending.current = controller; captured.current = request;
    setLoading(true); setError(null); setResult(null); setFeedback(null); setStale(false);
    try {
      const response = await planAction(request, controller.signal);
      if (pending.current !== controller || controller.signal.aborted) return;
      setResult(response); setStale(!planIsCurrent(request, useSimulationStore.getState()));
    } catch (failure) {
      if (pending.current !== controller || controller.signal.aborted) return;
      setError(failure instanceof TutorRequestError ? failure.message : 'Action planning is unreachable or timed out. Check the backend and retry.');
    } finally {
      if (pending.current === controller) { pending.current = null; setLoading(false); }
    }
  }
  function confirm() {
    if (result?.status !== 'proposal' || !captured.current) return;
    try {
      useSimulationStore.getState().confirmProposal(result, captured.current);
      captured.current = null; setResult(null); setStale(false);
      setFeedback('Experiment updated. Simulation paused and reset to t = 0.');
    } catch { setStale(true); setError('Proposal could not be applied. Regenerate with the current experiment.'); }
  }
  function cancel() { captured.current = null; setResult(null); setStale(false); setFeedback('Proposal cancelled. Experiment unchanged.'); }
  return <div>
    <p>{t("tutor:describe_one_experiment_change_review_the_verified_preview_and_confirm_before_anything_changes_")}</p>
    <form onSubmit={submit} aria-busy={loading}>
      <label htmlFor="experiment-instruction">{t("tutor:experiment_change_instruction")}</label>
      <textarea id="experiment-instruction" rows={3} maxLength={2000} value={instruction} disabled={loading}
        onChange={event => setInstruction(event.target.value)} placeholder={t("tutor:double_the_vertical_electric_field")} />
      <div className="tutor-actions"><small>{instruction.length}{t("tutor:2000_one_proposal_per_request")}</small>
        <button type="submit" className="primary" disabled={loading || !instruction.trim()}>{loading ? t('tutor:planning') : t("tutor:preview_experiment_change")}</button></div>
    </form>
    {loading && <p role="status">{t("tutor:planning_from_a_captured_snapshot_playback_remains_available")}</p>}
    {error && <p role="alert">{errorText(error)}</p>}
    {result&&<GeneratedLanguageNotice text={result.explanation}/>}
    {result?.status === 'clarification_needed' && <p role="status">{t("tutor:clarification_needed")} {result.explanation}</p>}
    {result?.status === 'proposal' && <article className="tutor-result" aria-label={t("tutor:ai_action_proposal")}>
      <h3>{t("tutor:proposed_experiment_change")}</h3><p>{result.explanation}</p>
      <p><strong>{t("tutor:confirmation_required_2")}</strong> {t("tutor:preview_calculated_with_f_qe_and_a_f_m_confirmation_pauses_playback_and_resets_time_and_traject")}</p>
      <PhysicsPreviewTable before={result.before} after={result.after} />
      {stale && <p role="status" className="stale-notice">{t("tutor:stale_proposal_experiment_parameters_or_reset_state_changed_regenerate_the_proposal")}</p>}
      <div className="buttons"><button className="primary" disabled={stale} onClick={confirm}>{t("tutor:confirm_experiment_change")}</button><button onClick={cancel}>{t("tutor:cancel_proposal")}</button></div>
    </article>}
    {feedback && <p role="status">{l(feedback)}</p>}
  </div>;
}
