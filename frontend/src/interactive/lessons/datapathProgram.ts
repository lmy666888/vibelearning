import type {Instr} from '../../engines/datapath';
/** Adds the first three memory words and stores the sum in word 8. */
export const PROGRAM:Instr[]=[{op:'addi',rd:1,ra:0,imm:3},{op:'load',rd:2,ra:1,imm:-1},{op:'add',rd:3,ra:3,rb:2},{op:'addi',rd:1,ra:1,imm:-1},{op:'beq',ra:1,rb:0,imm:1},{op:'beq',ra:0,rb:0,imm:-5},{op:'store',rb:3,ra:0,imm:8}];
export const DATA=[5,7,9];
