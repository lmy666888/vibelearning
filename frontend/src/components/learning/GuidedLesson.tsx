import {t,l,useLocale,errorText} from '../../i18n/index';
import { useSimulationStore } from '../../stores/simulationStore';
import { uniformElectricFieldLesson } from '../../learning/lessons/uniformElectricField';
import { getPreset } from '../../simulations/physics/uniform-electric-field/presets';

export function GuidedLesson() {useLocale();
  const stepId = useSimulationStore(state => state.currentLessonStepId);
  const navigate = useSimulationStore(state => state.navigateLesson);
  const applyPreset = useSimulationStore(state => state.applyPreset);
  const lesson = uniformElectricFieldLesson;
  const index = lesson.steps.findIndex(step => step.id === stepId);
  const step = lesson.steps[index];
  const preset = getPreset(step.suggestedPresetId);
  return <section className="panel learning-panel" aria-labelledby="lesson-heading">
    <span className="eyebrow">{t("physics:guided_learning_authored_lesson")}</span>
    <h2 id="lesson-heading">{l(lesson.title)}</h2>
    <p><b>{t("physics:learning_objective")}</b> {l(lesson.learningObjective)}</p>
    <div className="lesson-step" aria-live="polite" aria-atomic="true">
      <span className="tag">{t("cs:step")} {index + 1} {t("cs:of")} {lesson.steps.length}</span><h3>{l(step.title)}</h3>
      <p>{l(step.explanation)}</p><p className="concept-question"><b>{t("physics:think_about_it")}</b> {l(step.question)}</p>
    </div>
    <button className="apply-preset" onClick={() => applyPreset(step.suggestedPresetId)}>{t("physics:apply_suggested_preset")} {l(preset.title)}</button>
    <p className="control-note">{t("physics:navigating_steps_does_not_change_your_experiment_apply_a_preset_explicitly_when_ready")}</p>
    <div className="buttons lesson-navigation"><button onClick={() => navigate(-1)} disabled={index === 0}>{t("cs:previous_step")}</button>
      <button onClick={() => navigate(1)} disabled={index === lesson.steps.length - 1}>{t("cs:next_step")}</button></div>
  </section>;
}
