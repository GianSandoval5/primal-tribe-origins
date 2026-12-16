export interface CloudConfig {apiKey:string;authDomain:string;projectId:string;appId:string;storageBucket?:string;messagingSenderId?:string;measurementId?:string}
export type ConfigResult={kind:'disabled';missing:string[]}|{kind:'ready';config:CloudConfig};
export function readCloudConfig(env:Readonly<Record<string,unknown>>):ConfigResult{
 const get=(key:string)=>typeof env[key]==='string'?(env[key] as string).trim():'';
 const required=['VITE_FIREBASE_API_KEY','VITE_FIREBASE_AUTH_DOMAIN','VITE_FIREBASE_PROJECT_ID','VITE_FIREBASE_APP_ID'];
 const missing=required.filter(k=>!get(k));if(missing.length)return {kind:'disabled',missing};
 const config:CloudConfig={apiKey:get(required[0]!),authDomain:get(required[1]!),projectId:get(required[2]!),appId:get(required[3]!)};
 for(const [field,key] of [['storageBucket','VITE_FIREBASE_STORAGE_BUCKET'],['messagingSenderId','VITE_FIREBASE_MESSAGING_SENDER_ID'],['measurementId','VITE_FIREBASE_MEASUREMENT_ID']] as const){const v=get(key);if(v)config[field]=v;}
 return {kind:'ready',config};
}
export function accountError(error:unknown):string{
 const code=typeof error==='object'&&error!==null&&'code' in error?error.code:undefined;
 switch(code){
 case 'auth/network-request-failed':return 'Sin conexión con Firebase. Puedes seguir jugando localmente.';
 case 'auth/popup-blocked':case 'auth/popup-closed-by-user':case 'auth/cancelled-popup-request':return 'No se completó la ventana de Google. Inténtalo de nuevo o usa correo.';
 case 'auth/unauthorized-domain':return 'Este dominio no está autorizado en Firebase Authentication.';
 case 'auth/invalid-credential':case 'auth/wrong-password':case 'auth/user-not-found':case 'auth/invalid-email':return 'No se pudo iniciar sesión con esos datos.';
 case 'auth/email-already-in-use':return 'Ya existe una cuenta con ese correo. Inicia sesión.';
 case 'auth/weak-password':return 'La contraseña no cumple los requisitos de seguridad.';
 case 'auth/too-many-requests':return 'Demasiados intentos. Inténtalo más tarde.';
 default:return 'No se pudo completar la operación de cuenta. El juego local sigue disponible.';
 }
}
// Future cloud saves must always derive the owner from the authenticated user.
export function cloudSavePath(uid:string|null,slot:string):readonly [string,string,string,string]{
 if(!uid||uid.includes('/')||uid==='.'||uid==='..'||!['1','2','3'].includes(slot))throw new Error('Cuenta o ranura inválida');
 return ['users',uid,'saves',slot];
}
