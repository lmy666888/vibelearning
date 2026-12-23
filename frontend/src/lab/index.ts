import type {ComponentType} from 'react';

/** Experiments served by the Lab Bench at /experiment/:id. Each bench is its own lazy chunk. */
export const labLoaders:Record<string,()=>Promise<{default:ComponentType}>>={
 'acid-base-titration':()=>import('./experiments/titration/TitrationBench'),
 'digital-logic-adder':()=>import('./experiments/logic/LogicBench'),
 'rc-circuit-basics':()=>import('./experiments/circuit/CircuitBench'),
 'raft-fault-injection':()=>import('./experiments/raftFaultInjection/RaftFaultInjectionBench'),
 'gas-law-syringe':()=>import('./experiments/gasLaw/GasLawBench'),
 'ising-magnet':()=>import('./experiments/isingMagnet/IsingMagnetBench'),
 'double-pendulum-chaos':()=>import('./experiments/doublePendulum/DoublePendulumBench'),
 'brewster-glass':()=>import('./experiments/brewsterGlass/BrewsterGlassBench'),
 'photoelectric-effect-lab':()=>import('./experiments/photoelectric/PhotoelectricBench'),
 'stern-gerlach-chain':()=>import('./experiments/sternGerlach/SternGerlachBench'),
 'orbit-simulation-trust':()=>import('./experiments/simulationTrust/SimulationTrustBench'),
 'heat-rod-fit':()=>import('./experiments/heatRod/HeatRodBench'),
 'michelson-interferometer':()=>import('./experiments/michelson/MichelsonBench'),
 'oscilloscope-rc-filter':()=>import('./experiments/rcFilter/RcFilterBench'),
 'cart-pole-pid':()=>import('./experiments/pendulumPid/PendulumPidBench'),
 'fsm-code-lock':()=>import('./experiments/fsmDesign/FsmDesignBench'),
 'dye-colorimeter':()=>import('./experiments/dyeColorimeter/DyeColorimeterBench'),
 'enzyme-inhibitor':()=>import('./experiments/enzymeInhibitor/EnzymeInhibitorBench'),
 'tensile-test':()=>import('./experiments/tensileTest/TensileTestBench'),
 'distillation-column':()=>import('./experiments/distillationColumn/DistillationColumnBench'),
 'truss-bridge':()=>import('./experiments/trussBridge/TrussBridgeBench'),
 'pipe-flow':()=>import('./experiments/pipeFlow/PipeFlowBench'),
 'orbit-docking':()=>import('./experiments/orbitDocking/OrbitDockingBench'),
 'line-robot':()=>import('./experiments/lineRobot/LineRobotBench'),
};
export const hasLab=(id:string)=>Object.hasOwn(labLoaders,id);
