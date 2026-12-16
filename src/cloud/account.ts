import {accountError,type CloudConfig} from './config.ts';
import {mountCloudPanel,type CloudLocalActions} from './panel.ts';
// Loaded only when the account panel is explicitly activated. Local play never awaits Auth.
export async function connectAccount(panel:HTMLElement,config:CloudConfig,local:CloudLocalActions){
 const status=panel.querySelector<HTMLElement>('[data-account-status]')!;
 const connect=panel.querySelector<HTMLButtonElement>('[data-account-connect]')!;
 const form=panel.querySelector<HTMLFormElement>('form')!;
 const email=form.querySelector<HTMLInputElement>('input[type=email]')!;
 const password=form.querySelector<HTMLInputElement>('input[type=password]')!;
 const login=form.querySelector<HTMLButtonElement>('[data-account-login]')!;
 const register=form.querySelector<HTMLButtonElement>('[data-account-register]')!;
 const google=panel.querySelector<HTMLButtonElement>('[data-account-google]')!;
 const logout=panel.querySelector<HTMLButtonElement>('[data-account-logout]')!;
 connect.disabled=true;status.textContent='Conectando cuenta…';
 try{
  const [{initializeApp,getApps},sdk]=await Promise.all([import('firebase/app'),import('firebase/auth')]);
  const app=getApps().find(a=>a.name==='primal-tribe-account')??initializeApp(config,'primal-tribe-account');
  const auth=sdk.getAuth(app);auth.languageCode='es';
  const updateCloud=mountCloudPanel(panel,auth,local);
  let busy=false,ready=false;
  function controls(){
   const user=auth.currentUser;
   form.hidden=!ready||!!user;google.hidden=!ready||!!user;logout.hidden=!ready||!user;
   login.disabled=register.disabled=google.disabled=logout.disabled=busy||!ready;
   if(user)password.value='';
  }
  async function run(operation:()=>Promise<unknown>){
   if(busy||!ready)return;busy=true;controls();
   try{await operation();}catch(error){status.textContent=accountError(error);}finally{password.value='';busy=false;controls();}
  }
  form.onsubmit=e=>{e.preventDefault();if(form.reportValidity())void run(()=>sdk.signInWithEmailAndPassword(auth,email.value.trim(),password.value));};
  register.onclick=()=>{if(form.reportValidity())void run(()=>sdk.createUserWithEmailAndPassword(auth,email.value.trim(),password.value));};
  google.onclick=()=>{void run(()=>sdk.signInWithPopup(auth,new sdk.GoogleAuthProvider()));};
  logout.onclick=()=>{void run(()=>sdk.signOut(auth));};
  sdk.onAuthStateChanged(auth,user=>{ready=true;status.textContent=user?'Cuenta: '+(user.email??user.displayName??'Sesión activa')+' · Copias de nube opcionales.':'Modo invitado. Puedes iniciar sesión o seguir jugando.';updateCloud(user?.uid??null);controls();},error=>{updateCloud(null);status.textContent=accountError(error);});
  connect.hidden=true;controls();
 }catch(error){status.textContent=accountError(error);connect.disabled=false;}
}
