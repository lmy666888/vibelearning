import {t,l,useLocale,errorText} from '../../i18n/index';
import { useSimulationStore } from '../../stores/simulationStore';
import { experimentPresets, getPreset } from '../../simulations/physics/uniform-electric-field/presets';

export function ExperimentPresets() {useLocale();
  const activeId = useSimulationStore(state => state.activePresetId);
  const applyPreset = useSimulationStore(state => state.applyPreset);
  const selected = activeId ? getPreset(activeId) : null;
  return <section className="panel learning-panel" aria-labelledby="presets-heading">
    <span className="eyebrow">{t("physics:explore_the_variables")}</span>
    <h2 id="presets-heading">{t("physics:experiment_presets_2")}</h2>
    <p>{t("physics:start_with_a_controlled_experiment_then_change_one_variable")}</p>
    <div className="preset-grid">
      {experimentPresets.map(preset => <button key={preset.id} className="preset-card"
        aria-pressed={activeId === preset.id} onClick={() => applyPreset(preset.id)}>
        <strong>{l(preset.title)}</strong><span>{l(preset.description)}</span>
      </button>)}
    </div>
    <div className="experiment-description" aria-live="polite">
      {selected ? <><h3>{l(selected.title)}</h3><p>{l(selected.description)}</p>
        <p><b>{t("physics:objective")}</b> {l(selected.learningObjective)}</p><p><b>{t("physics:expected_behavior_2")}</b> {l(selected.expectedBehavior)}</p></>
        : <p>{t("physics:custom_experiment_select_a_preset_to_see_its_objective_and_expected_behavior")}</p>}
    </div>
  </section>;
}
