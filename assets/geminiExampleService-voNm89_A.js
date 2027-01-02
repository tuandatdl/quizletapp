import{d as C,o as S,u as G}from"./gemini-BvN4L0MF.js";var d={A1:"Basic, very simple vocabulary, present tense, short sentence structure (< 8 words).",A2:"Simple routine situations, basic connectors (and, but, because), daily life context.",B1:"Intermediate, everyday work/school/travel context, modal verbs, compound sentences.",B2:"Upper-intermediate, professional/academic nuances, idiomatic usage, complex clauses.",C1:"Advanced, formal/sophisticated tone, abstract ideas, nuanced collocations, varied sentence structure.",C2:"Mastery level, highly idiomatic, literary or specialized precision, complex stylistic nuance."},b=()=>{try{const t=typeof localStorage<"u"?localStorage.getItem("lexis_gemini_api_key"):null;if(t&&t.trim())return t.trim()}catch{}return null},I=async t=>{const{term:p,language:u,level:m="B1",partOfSpeech:g="",meaningVi:h="",apiKey:s}=t,o=s!==void 0?s:b();if(!o)throw new Error("Vui lòng cấu hình Gemini API Key trong phần Cài đặt để sử dụng tính năng tạo ví dụ AI.");const y=u==="zh"?"Chinese (Mandarin with Pinyin)":"English",r=(m||"B1").toUpperCase(),f=d[r]||d.B1,v=`You are an expert language educator.
Generate exactly 2 realistic, high-quality contextual example sentences for the following vocabulary word:
- Word: "${p}"
- Target Language: ${y}
- Part of Speech: ${g||"Not specified"}
- Meaning in Vietnamese: ${h||"Not specified"}
- Target CEFR Level: ${r}
- CEFR Guideline: ${f}

Requirements:
1. Sentences must naturally demonstrate the core meaning and proper grammatical usage of the word.
2. The complexity of grammar and surrounding vocabulary must strictly match the CEFR ${r} guideline.
3. Provide an accurate, natural Vietnamese translation for each sentence.
4. Return ONLY a valid JSON array matching this exact schema:
[
  { "sentence": "Example sentence 1", "translation": "Bản dịch tiếng Việt 1" },
  { "sentence": "Example sentence 2", "translation": "Bản dịch tiếng Việt 2" }
]`,c=o.trim(),x=G(c),i=(await S(x,async e=>{const w=`https://generativelanguage.googleapis.com/v1beta/models/${e}:generateContent`,n=await fetch(w,{method:"POST",headers:{"Content-Type":"application/json","x-goog-api-key":c},body:JSON.stringify({contents:[{parts:[{text:v}]}],generationConfig:{responseMimeType:"application/json",temperature:.4}})});if(!n.ok){const E=await n.json().catch(()=>({})),l=new Error(E?.error?.message||`Gemini API error: ${n.status}`);throw l.status=n.status,l}return n.json()},{shouldFallback:e=>C(e)||e?.status===404||e?.status===400||e?.status===429}))?.candidates?.[0]?.content?.parts?.[0]?.text;if(!i)throw new Error("Không nhận được phản hồi từ AI Gemini.");let a=[];try{const e=i.replace(/^```(?:json)?\s*/i,"").replace(/```\s*$/,"").trim();a=JSON.parse(e)}catch(e){console.error("[Gemini] JSON.parse failed for example response:",e,{rawText:i}),a=[]}if(!Array.isArray(a)||a.length===0)throw new Error("Định dạng dữ liệu trả về từ AI không hợp lệ.");return a};export{b as n,I as t};
