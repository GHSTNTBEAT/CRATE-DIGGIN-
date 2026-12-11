// Cloudflare Pages Function. Imposta la variabile d'ambiente YT_API_KEY nelle impostazioni del progetto.
const J=(o,s=200)=>new Response(JSON.stringify(o),{status:s,headers:{'content-type':'application/json'}});
export async function onRequest({request,env}){
 if(!env.YT_API_KEY)return J({error:'YT_API_KEY mancante'},500);
 const p=new URL(request.url).searchParams,ch=p.get('type')==='channel',k=env.YT_API_KEY;
 const s=new URLSearchParams({part:'snippet',type:ch?'channel':'video',q:p.get('q')||'',maxResults:'25',key:k});
 if(!ch){s.set('videoEmbeddable','true');s.set('videoSyndicated','true')}
 if(p.get('pageToken'))s.set('pageToken',p.get('pageToken'));
 const r=await fetch('https://www.googleapis.com/youtube/v3/search?'+s,{cf:{cacheTtl:86400}}),d=await r.json();
 if(!r.ok)return J({error:d.error?.message||'API error'},r.status);
 if(ch)return J({items:d.items.map(i=>({id:i.snippet.channelId,title:i.snippet.title}))});
 const ids=d.items.map(i=>i.id.videoId).join(',');
 const v=await(await fetch('https://www.googleapis.com/youtube/v3/videos?'+new URLSearchParams({part:'snippet,statistics',id:ids,key:k}),{cf:{cacheTtl:86400}})).json();
 return J({next:d.nextPageToken||null,items:(v.items||[]).map(i=>({id:i.id,title:i.snippet.title,desc:(i.snippet.description||'').slice(0,600),ch:i.snippet.channelTitle,chId:i.snippet.channelId,thumb:i.snippet.thumbnails?.medium?.url,views:+(i.statistics?.viewCount||0),pub:i.snippet.publishedAt}))});}
