import type {SaveSummary,SaveRepository} from './repository.ts';
import type {Snapshot} from './snapshot.ts';
export const AUTOSAVE_TICKS=30;
export type AutosaveResult={kind:'skipped'|'conflict'}|{kind:'saved';summary:SaveSummary};
// One in-flight operation; only an existing, explicitly saved or loaded slot is eligible.
export class AutosaveController {
 private baseline:SaveSummary|null=null;
 private pending=false;
 private enabled=false;
 arm(summary:SaveSummary){this.baseline={...summary};this.enabled=true;}
 disarm(){this.enabled=false;this.baseline=null;}
 get active(){return this.enabled&&this.baseline!==null;}
 async run(repository:SaveRepository,slot:string,tick:number,capture:()=>Snapshot):Promise<AutosaveResult>{
  const expected=this.baseline;
  if(!this.enabled||!expected||this.pending||expected.slot!==slot||tick-expected.tick<AUTOSAVE_TICKS)return {kind:'skipped'};
  this.pending=true;
  try{
   const result=await repository.saveIfUnchanged(slot,capture(),expected);
   if(this.baseline===expected){if(result)this.baseline={...result};else this.disarm();}
   return result?{kind:'saved',summary:result}:{kind:'conflict'};
  }finally{this.pending=false;}
 }
}
