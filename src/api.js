const baseURL=(import.meta.env.VITE_API_BASE_URL||'').replace(/\/$/,'')
const TOKEN_KEY='heladerias_club_access_token', BUSINESS_KEY='heladerias_club_business_id'
const CUSTOMER_TOKEN_KEY='heladerias_club_customer_token'
export function getApiBaseUrl(){return baseURL}
export function getAccessToken(){return sessionStorage.getItem(TOKEN_KEY)}
export function setAccessToken(token){if(token)sessionStorage.setItem(TOKEN_KEY,token);else{sessionStorage.removeItem(TOKEN_KEY);sessionStorage.removeItem(BUSINESS_KEY)}}
export function getBusinessId(){return sessionStorage.getItem(BUSINESS_KEY)}
export function setBusinessId(id){if(id)sessionStorage.setItem(BUSINESS_KEY,String(id));else sessionStorage.removeItem(BUSINESS_KEY)}
export function setCustomerToken(token){if(token)sessionStorage.setItem(CUSTOMER_TOKEN_KEY,token);else sessionStorage.removeItem(CUSTOMER_TOKEN_KEY)}
export function getCustomerToken(){return sessionStorage.getItem(CUSTOMER_TOKEN_KEY)}
async function request(path,options={},token=null){
 if(!baseURL)throw new Error('Falta configurar VITE_API_BASE_URL en Vercel.')
 const headers={Accept:'application/json',...(options.body?{'Content-Type':'application/json'}:{}),...(token?{Authorization:\`Bearer \${token}\`}:{}),...(options.headers||{})}
 const response=await fetch(\`\${baseURL}/\${path.replace(/^\\//,'')}\`,{...options,headers})
 const payload=await response.json().catch(()=>({}))
 if(!response.ok){const validation=payload.errors?Object.values(payload.errors).flat().join(' '):'';const error=new Error(validation||payload.message||\`Error HTTP \${response.status}\`);error.status=response.status;error.payload=payload;throw error}
 return payload
}
export async function apiRequest(path,options={}){
 const token=getAccessToken()
 const headers={...(getBusinessId()?{'X-Business-Id':getBusinessId()}:{}),...(options.headers||{})}
 try{return await request(path,{...options,headers},token)}
 catch(error){if(error.status===401&&token&&!path.startsWith('public/')){setAccessToken(null);window.location.replace('/login')}throw error}
}
export async function customerRequest(path,options={}){
 const token=getCustomerToken()
 if(!token)throw new Error('Tu sesión de cliente venció. Vuelve a ingresar.')
 try{return await request(path,options,token)}
 catch(error){if(error.status===401){setCustomerToken(null);window.location.replace('/club/'+(window.location.pathname.split('/')[2]||''))}throw error}
}
export const apiConfig={baseURL}
