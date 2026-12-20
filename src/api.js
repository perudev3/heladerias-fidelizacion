const baseURL=(import.meta.env.VITE_API_BASE_URL||'').replace(/\/$/,'')
const TOKEN_KEY='heladerias_club_access_token', BUSINESS_KEY='heladerias_club_business_id'
export function getApiBaseUrl(){return baseURL}
export function getAccessToken(){return sessionStorage.getItem(TOKEN_KEY)}
export function setAccessToken(token){if(token)sessionStorage.setItem(TOKEN_KEY,token);else{sessionStorage.removeItem(TOKEN_KEY);sessionStorage.removeItem(BUSINESS_KEY)}}
export function getBusinessId(){return sessionStorage.getItem(BUSINESS_KEY)}
export function setBusinessId(id){if(id)sessionStorage.setItem(BUSINESS_KEY,String(id));else sessionStorage.removeItem(BUSINESS_KEY)}
export async function apiRequest(path,options={}){
 if(!baseURL)throw new Error('Falta configurar VITE_API_BASE_URL en Vercel.')
 const token=getAccessToken()
 const headers={Accept:'application/json',...(options.body?{'Content-Type':'application/json'}:{}),...(token?{Authorization:`Bearer ${token}`}:{}),...(getBusinessId()?{'X-Business-Id':getBusinessId()}:{}),...(options.headers||{})}
 const response=await fetch(`${baseURL}/${path.replace(/^\//,'')}`,{...options,headers})
 const payload=await response.json().catch(()=>({}))
 if(response.status===401&&token&&!path.startsWith('public/')){setAccessToken(null);window.location.replace('/login')}
 if(!response.ok){const validation=payload.errors?Object.values(payload.errors).flat().join(' '):'';const error=new Error(validation||payload.message||`Error HTTP ${response.status}`);error.status=response.status;error.payload=payload;throw error}
 return payload
}
export const apiConfig={baseURL}
