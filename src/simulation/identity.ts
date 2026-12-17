export type Sex = 'hombre' | 'mujer';
export type LifeStage = 'bebé' | 'niño' | 'adolescente' | 'adulto' | 'anciano';
export interface Identity {
 sex: Sex;
 ageYears: number;
 appearance: { skin: number; hair: number; clothing: number; height: number };
 parentIds: string[];
 partnerId: string | null;
}
export function lifeStage(ageYears: number): LifeStage {
 if(ageYears<3) return 'bebé';
 if(ageYears<12) return 'niño';
 if(ageYears<18) return 'adolescente';
 if(ageYears<60) return 'adulto';
 return 'anciano';
}
export function founderIdentity(index: number): Identity {
 return {
  sex:index%2===0?'hombre':'mujer',
  ageYears:[32,30,28,26,24,23,35,29,27,25,31,28,34,22][index]!,
  appearance:{skin:[0xc89462,0x986944,0xe0ae80,0xb57d51][index%4]!,hair:[0x35271f,0x4b3022,0x211b18][index%3]!,clothing:[0x976442,0x536d82,0x9c754e,0x8b5261][index%4]!,height:[1.78,1.64,1.72,1.68,1.8,1.67,1.74,1.7,1.76,1.66,1.79,1.69,1.73,1.65][index]!},
  parentIds:[],partnerId:null
 };
}
