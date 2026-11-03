import {t,l,useLocale,errorText} from '../../i18n/index';
import { physicsPreview } from '../../services/actions';
import type { SimulationParameters } from '../../simulations/physics/uniform-electric-field/types';
const number=(v:number)=>v===0?'0':`${v>0?'+':'−'}${Math.abs(v).toPrecision(4)}`;
const vector=(v:{x:number;y:number})=>`(${number(v.x)}, ${number(v.y)})`;
export function PhysicsPreviewTable({before,after}:{before:SimulationParameters;after:SimulationParameters}){useLocale();
  const values=(p:SimulationParameters)=>{const physics=physicsPreview(p);return [number(p.charge),number(p.mass),vector(p.field),vector(physics.force),vector(physics.acceleration),number(physics.acceleration_magnitude),vector(p.initialVelocity),vector(p.initialPosition)];};
  return <div className="proposal-table" tabIndex={0} aria-label={t("tutor:physics_preview_comparison")}><table><thead><tr><th>{t("physics:quantity_si")}</th><th>{t("common:before")}</th><th>{t("physics:after_confirmation")}</th></tr></thead><tbody>
    {[t("physics:charge_q_c"),t("physics:mass_m_kg"),t("physics:electric_field_e_n_c"),t("physics:electric_force_f_n"),t("physics:acceleration_a_m_s"),'Acceleration magnitude |a| (m/s²)',t("physics:initial_velocity_v_m_s"),t("physics:initial_position_r_m")].map((label,i)=><tr key={label}><th scope="row">{l(label)}</th><td>{values(before)[i]}</td><td>{values(after)[i]}</td></tr>)}
  </tbody></table></div>;
}
