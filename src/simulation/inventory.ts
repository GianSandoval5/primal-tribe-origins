export const resources = ['madera','piedra','carne','fruta','agua','huesos','pieles','hierbas','semillas','arcilla','minerales','cristales','peces','cobre','estaño','bronce','mineral de hierro','hierro'] as const;
export type Resource = typeof resources[number];
export interface Inventory { capacity:number; unlimited?:true; items:Partial<Record<Resource,number>> }
const validAmount=(n:number)=>Number.isSafeInteger(n)&&n>0;
export function createInventory(capacity:number):Inventory {
 if(!Number.isSafeInteger(capacity)||capacity<0)throw new RangeError('Invalid inventory capacity');
 return {capacity,items:{}};
}
export function quantity(bag:Readonly<Inventory>,resource:Resource):number {return bag.items[resource]??0;}
export function usedCapacity(bag:Readonly<Inventory>):number {return resources.reduce((sum,r)=>sum+quantity(bag,r),0);}
export function freeCapacity(bag:Readonly<Inventory>):number {return (bag.unlimited?Number.MAX_SAFE_INTEGER:bag.capacity)-usedCapacity(bag);}
export function deposit(bag:Inventory,resource:Resource,amount:number):boolean {
 if(!resources.includes(resource)||!validAmount(amount)||amount>freeCapacity(bag))return false;
 bag.items[resource]=quantity(bag,resource)+amount;return true;
}
export function withdraw(bag:Inventory,resource:Resource,amount:number):boolean {
 if(!resources.includes(resource)||!validAmount(amount)||amount>quantity(bag,resource))return false;
 const remaining=quantity(bag,resource)-amount;
 if(remaining===0)delete bag.items[resource];else bag.items[resource]=remaining;
 return true;
}
// All-or-nothing transfer: never removes material if the receiver cannot accept it.
export function transfer(source:Inventory,target:Inventory,resource:Resource,amount:number):boolean {
 if(source===target||!resources.includes(resource)||!validAmount(amount)||amount>quantity(source,resource)||amount>freeCapacity(target))return false;
 withdraw(source,resource,amount);deposit(target,resource,amount);return true;
}
