import {GeneratedLanguageNotice} from '../../i18n/GeneratedLanguageNotice';
import {t,l,useLocale,errorText} from '../../i18n/index';
import {AIUsageFeedback} from './AIUsageFeedback';
import { ExperimentActionForm } from './ExperimentActionForm';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useSimulationStore } from '../../stores/simulationStore';
import { askTutor, captureTutorRequest, isSnapshotCurrent, TutorRequestError, type Explanation, type TutorRequest } from '../../services/tutor';

export const suggestedQuestions = [
  'Why does charge polarity change the acceleration direction?',
  'What happens if I double the electric field?',
  'Why does particle mass affect acceleration?',
];
interface Result { request: TutorRequest; explanation: Explanation }
export function AITutorPanel() {useLocale();
  const [mode, setMode] = useState<'explain' | 'plan'>('explain');
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [stale, setStale] = useState(false);
  const [submitted, setSubmitted] = useState<TutorRequest | null>(null);
  const snapshot = useRef<TutorRequest | null>(null);
  const staleValue = useRef(false);
  function updateStale(changed: boolean) {
    if (staleValue.current !== changed) { staleValue.current = changed; setStale(changed); }
  }
  const pending = useRef<AbortController | null>(null);
  useEffect(() => {
    const unsubscribe = useSimulationStore.subscribe(state => {
      if (snapshot.current) {
        const changed = !isSnapshotCurrent(snapshot.current.simulation_context, state);
        updateStale(changed);
      }
    });
    return () => { unsubscribe(); pending.current?.abort(); pending.current = null; };
  }, []);
  async function submit(event?: FormEvent) {
    event?.preventDefault();
    if (pending.current) return;
    let request: TutorRequest;
    try { request = captureTutorRequest(question, useSimulationStore.getState()); }
    catch (failure) { setError((failure as Error).message); return; }
    const controller = new AbortController();
    pending.current = controller;
    snapshot.current = request;
    setSubmitted(request); setLoading(true); setError(null); setResult(null); updateStale(false);
    try {
      const explanation = await askTutor(request, controller.signal);
      if (pending.current !== controller || controller.signal.aborted) return;
      setResult({ request, explanation });
      updateStale(!isSnapshotCurrent(request.simulation_context, useSimulationStore.getState()));
    } catch (failure) {
      if (pending.current !== controller || controller.signal.aborted) return;
      setError(failure instanceof TutorRequestError ? failure.message
        : 'AI Tutor is unreachable or the request timed out. Check the backend and retry.');
    } finally {
      if (pending.current === controller) { pending.current = null; setLoading(false); }
    }
  }
  return <section className="panel ai-tutor" aria-labelledby="ai-tutor-heading"><AIUsageFeedback/>
    <span className="eyebrow">{t("tutor:context_aware_physics_explanations")}</span>
    <h2 id="ai-tutor-heading">{t("tutor:ai_tutor")}</h2>
    <div className="buttons" aria-label={t("tutor:tutor_mode")}>
      <button aria-pressed={mode === 'explain'} disabled={loading} onClick={() => setMode('explain')}>{t("tutor:ask_a_physics_question")}</button>
      <button aria-pressed={mode === 'plan'} disabled={loading} onClick={() => setMode('plan')}>{t("tutor:request_an_experiment_change")}</button>
    </div>
    {mode === 'plan' ? <ExperimentActionForm /> : <>
    <p>{t("tutor:ask_about_the_current_simulation_your_question_and_an_si_snapshot_are_sent_to_the_configured_pr")}</p>
    <div className="suggested-questions" aria-label={t("tutor:suggested_questions")}>
      {suggestedQuestions.map(text => <button key={text} disabled={loading} onClick={() => setQuestion(l(text))}>{l(text)}</button>)}
    </div>
    <form onSubmit={submit} aria-busy={loading}>
      <label htmlFor="tutor-question">{t("tutor:your_physics_question")}</label>
      <textarea id="tutor-question" value={question} maxLength={2000} rows={3} disabled={loading}
        onChange={event => setQuestion(event.target.value)} placeholder={t("tutor:why_is_my_particle_accelerating_downward")} />
      <div className="tutor-actions"><small>{question.length}{t("tutor:2000_replies_use_the_shared_ai_language_preference")}</small>
        <button type="submit" className="primary" disabled={loading || !question.trim()}>{loading ? t("tutor:asking") : t("tutor:ask_ai_tutor")}</button></div>
    </form>
    {loading && <p role="status">{t("tutor:generating_an_explanation_from_the_submitted_snapshot_simulation_playback_remains_available")}</p>}
    {submitted && <p className="snapshot-summary" data-testid="tutor-snapshot">{t("tutor:submitted_snapshot_t")} {submitted.simulation_context.time.toFixed(3)} {t("tutor:s_preset")} {submitted.simulation_context.activePresetId ?? 'custom'} · q = {submitted.simulation_context.parameters.charge.toExponential(3)} C · m = {submitted.simulation_context.parameters.mass.toExponential(3)} kg · E = ({submitted.simulation_context.parameters.field.x}, {submitted.simulation_context.parameters.field.y}) N/C</p>}
    {submitted && stale && <p className="stale-notice" role="status">{t("tutor:earlier_simulation_snapshot_the_experiment_time_or_lesson_has_changed_this_explanation_refers_t")}</p>}
    {error && <div role="alert"><p>{errorText(error)}</p><button disabled={loading} onClick={() => void submit()}>{t("tutor:retry_with_current_snapshot")}</button></div>}
    {result && <article className="tutor-result" aria-label={t("tutor:ai_explanation")} aria-live="polite">
      <h3>{t("tutor:explanation")}</h3><p className="submitted-question">{t("tutor:question")} {l(result.request.question)}</p><GeneratedLanguageNotice text={result.explanation.answer} requestedLocale={result.request.preferred_language}/><p className="tutor-answer">{result.explanation.answer}</p>
      <h4>{t("tutor:key_concepts")}</h4><ul>{result.explanation.key_concepts.map((concept, index) => <li key={index}>{concept}</li>)}</ul>
      <h4>{t("tutor:related_equations")}</h4><ul>{result.explanation.related_equations.map((equation, index) => <li key={index}>{equation}</li>)}</ul>
    </article>}
    </>}
  </section>;
}
