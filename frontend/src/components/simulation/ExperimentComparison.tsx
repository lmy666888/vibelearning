import {t,l,useLocale,errorText} from '../../i18n/index';
import { useMemo } from 'react';
import { useSimulationStore } from '../../stores/simulationStore';
import { compareExperiments } from '../../simulations/physics/uniform-electric-field/comparison';
import { formatNumber } from './SimulationInfo';

function signed(value: number): string {
  return `${value > 0 ? '+' : ''}${formatNumber(value)}`;
}
export function ExperimentComparison() {useLocale();
  const parameters = useSimulationStore(state => state.parameters);
  const baseline = useSimulationStore(state => state.baseline);
  const saveBaseline = useSimulationStore(state => state.saveBaseline);
  const clearBaseline = useSimulationStore(state => state.clearBaseline);
  const rows = useMemo(() => baseline ? compareExperiments(baseline, parameters) : [], [baseline, parameters]);
  return <section className="panel comparison-panel" aria-labelledby="comparison-heading">
    <div className="comparison-heading"><div><span className="eyebrow">{t("physics:analyze_your_experiment")}</span>
      <h2 id="comparison-heading">{t("physics:experiment_comparison_2")}</h2></div>
      <div className="buttons"><button className="primary" onClick={saveBaseline}>{baseline ? t("physics:replace_baseline") : t("common:save_baseline")}</button>
        <button onClick={clearBaseline} disabled={!baseline}>{t("common:clear_baseline")}</button></div></div>
    {baseline ? <><p role="status">{t("physics:baseline_saved_comparison_uses_parameters_only_and_stays_fixed_while_time_advances")}</p>
      <p id="comparison-rule">{t("physics:signed_change_current_baseline_absolute_difference_percent_100_baseline_component_percentages_d")}</p>
      <div className="table-scroll" tabIndex={0} role="region" aria-label={t("physics:experiment_comparison_table")}><table aria-describedby="comparison-rule">
        <caption className="sr-only">{t("physics:baseline_and_current_physical_parameters_and_derived_quantities")}</caption>
        <thead><tr><th scope="col">{t("physics:quantity_unit")}</th><th scope="col">{t("common:baseline")}</th><th scope="col">{t("common:current")}</th><th scope="col">{t("physics:signed_change")}</th><th scope="col">{t("physics:absolute_difference")}</th><th scope="col">{t("physics:percent_change")}</th></tr></thead>
        <tbody>{rows.map(row => <tr key={row.id} data-testid={`comparison-${row.id}`}>
          <th scope="row">{l(row.label)} <small>({row.unit})</small></th>
          <td>{formatNumber(row.baseline)}</td><td>{formatNumber(row.current)}</td>
          <td>{row.delta === null ? t("physics:n_a_numeric_range") : signed(row.delta)}</td>
          <td>{row.delta === null ? t("physics:n_a_numeric_range") : formatNumber(Math.abs(row.delta))}</td>
          <td>{row.percent === null ? `N/A — ${row.reason === 'zero-baseline' ? t("physics:zero_baseline") : t("physics:numeric_range")}` : `${signed(row.percent)}%`} <small>({l(row.kind)})</small></td>
        </tr>)}</tbody></table></div></>
      : <p role="status">{t("physics:no_baseline_saved_save_the_current_parameters_then_modify_a_control_or_select_another_preset")}</p>}
  </section>;
}
