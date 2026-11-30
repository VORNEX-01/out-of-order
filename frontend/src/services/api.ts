export const API=(import.meta.env.VITE_API_BASE_URL||"http://127.0.0.1:8010/api").replace(/\/$/,"");
export const apiUrl=(path:string)=>API+(path.startsWith("/")?path:"/"+path);
export async function fetchJson<T>(path:string,signal?:AbortSignal):Promise<T>{
 const response=await fetch(apiUrl(path),{signal,headers:{Accept:"application/json"}});
 if(!response.ok)throw new Error("Request failed ("+response.status+"): "+path);
 return response.json() as Promise<T>;
}
