import { useState, useEffect, useRef } from "react"

const SUPABASE_URL      = 'https://auzmmdljyzbaykzgwjqf.supabase.co'
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImF1em1tZGxqeXpiYXlremd3anFmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODMzMTI3MTAsImV4cCI6MjA5ODg4ODcxMH0.KA0Aoi6r5MQxYk60ODI9wF5FObtmLFbOWwIb3hxn3KM'
const ADMIN_EMAIL       = 'jahangirdasti33010@gmail.com'
const WHATSAPP_NUMBER   = '923003477688'
const READY = true

const SUBJECTS = [
  { id:'ca', name:'Current Affairs',      icon:'📰' },
  { id:'pa', name:'Pakistan Affairs',     icon:'🇵🇰' },
  { id:'gk', name:'General Knowledge',    icon:'🌍' },
  { id:'en', name:'English',              icon:'✍️'  },
  { id:'is', name:'Islamiat',             icon:'☪️'  },
  { id:'es', name:'Everyday Science',     icon:'🔬' },
  { id:'co', name:'Pakistan Constitution',icon:'⚖️'  },
  { id:'ge', name:'Geography',            icon:'🗺️'  },
]
const DAWN = [
  { name:'Dawn Homepage', url:'https://www.dawn.com',            icon:'🏠', desc:'All latest news'    },
  { name:'Pakistan',      url:'https://www.dawn.com/pakistan',   icon:'🇵🇰',desc:'National news'      },
  { name:'World',         url:'https://www.dawn.com/world',      icon:'🌍', desc:'International news' },
  { name:'Opinion',       url:'https://www.dawn.com/opinion',    icon:'✍️', desc:'Editorials & views' },
  { name:'Business',      url:'https://www.dawn.com/business',   icon:'💼', desc:'Economy & finance'  },
  { name:'Technology',    url:'https://www.dawn.com/technology', icon:'💻', desc:'Tech updates'        },
]

const T = {
  bg:'#0a0f1e', card:'#131929', card2:'#1a2338', border:'#263352',
  green:'#16a34a', greenDim:'#14532d', red:'#dc2626', redDim:'#450a0a',
  blue:'#3b82f6', gold:'#f59e0b', text:'#e8edf5', muted:'#7a8aab',
}
const page  = { minHeight:'100vh', background:T.bg, color:T.text, fontFamily:'"Inter",system-ui,sans-serif' }
const card  = { background:T.card, borderRadius:16, padding:18, marginBottom:12, border:`1px solid ${T.border}` }
const inp   = { width:'100%', boxSizing:'border-box', background:T.bg, border:`1px solid ${T.border}`, borderRadius:10, padding:'12px 14px', color:T.text, fontSize:15, marginBottom:10, outline:'none' }
const btn   = (bg=T.green, sm=false) => ({ background:bg, color:'#fff', border:'none', borderRadius:10, padding:sm?'9px 12px':'13px 18px', fontSize:sm?13:15, fontWeight:600, cursor:'pointer', width:'100%', display:'block' })
const ghost = { background:'none', border:'none', color:T.muted, cursor:'pointer', fontSize:14, padding:0 }
const Err   = { background:T.redDim, border:`1px solid ${T.red}`, borderRadius:9, padding:'10px 14px', marginBottom:10, fontSize:14, color:'#fca5a5' }
const Info  = { background:'#0f2040', border:`1px solid #3b82f644`, borderRadius:9, padding:'10px 14px', marginBottom:10, fontSize:13, color:'#93c5fd' }

const hdr = t => ({'Content-Type':'application/json','apikey':SUPABASE_ANON_KEY,...(t?{Authorization:`Bearer ${t}`}:{})})
const db = {
  signIn:      async(e,p)   =>(await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=password`,{method:'POST',headers:hdr(),body:JSON.stringify({email:e,password:p})})).json(),
  signUp:      async(e,p,n) =>(await fetch(`${SUPABASE_URL}/auth/v1/signup`,{method:'POST',headers:hdr(),body:JSON.stringify({email:e,password:p,data:{full_name:n}})})).json(),
  signOut:     async t       =>fetch(`${SUPABASE_URL}/auth/v1/logout`,{method:'POST',headers:hdr(t)}),
  getProfile:  async(uid,t) =>{const r=await(await fetch(`${SUPABASE_URL}/rest/v1/profiles?id=eq.${uid}&select=*`,{headers:hdr(t)})).json();return Array.isArray(r)?r[0]:null},
  allProfiles: async t       =>(await fetch(`${SUPABASE_URL}/rest/v1/profiles?select=*&order=created_at.desc`,{headers:hdr(t)})).json(),
  patch:       async(uid,d,t)=>fetch(`${SUPABASE_URL}/rest/v1/profiles?id=eq.${uid}`,{method:'PATCH',headers:hdr(t),body:JSON.stringify(d)}),
}

async function makeMCQs(subject, n=10) {
  const r = await fetch('https://api.anthropic.com/v1/messages',{
    method:'POST', headers:{'Content-Type':'application/json'},
    body:JSON.stringify({model:'claude-sonnet-4-6', max_tokens:1000,
      messages:[{role:'user',content:
        `Create ${n} MCQs for CSS Pakistan exam on: ${subject}.\nReturn ONLY valid JSON, no markdown:\n{"questions":[{"q":"Question?","opts":["A. one","B. two","C. three","D. four"],"ans":0,"exp":"Why this is correct"}]}`
      }]
    })
  })
  const d=await r.json()
  const txt=(d.content||[]).map(x=>x.text||'').join('').replace(/```\w*\n?/g,'').trim()
  return JSON.parse(txt)
}

function LoginScreen({onLogin,onReg,loading,error}) {
  const [e,setE]=useState(''), [p,setP]=useState('')
  return (
    <div style={{...page,display:'flex',alignItems:'center',justifyContent:'center',padding:20}}>
      <div style={{width:'100%',maxWidth:400}}>
        <div style={{textAlign:'center',marginBottom:32}}>
          <div style={{fontSize:68}}>🎓</div>
          <h1 style={{fontSize:28,fontWeight:800,margin:'8px 0 4px'}}>NexAcademy</h1>
          <p style={{color:T.muted,margin:0,fontSize:14}}>CSS Pakistan Exam Preparation</p>
        </div>
        <div style={card}>
          <div style={{fontWeight:700,fontSize:18,marginBottom:18}}>Login to Your Account</div>
          <label style={{fontSize:13,color:T.muted,display:'block',marginBottom:4}}>Email Address</label>
          <input style={inp} type="email" placeholder="you@email.com" value={e} onChange={ev=>setE(ev.target.value)} />
          <label style={{fontSize:13,color:T.muted,display:'block',marginBottom:4}}>Password</label>
          <input style={inp} type="password" placeholder="••••••••" value={p} onChange={ev=>setP(ev.target.value)} onKeyDown={ev=>ev.key==='Enter'&&onLogin(e,p)} />
          {error&&<div style={Err}>{error}</div>}
          <button style={btn()} onClick={()=>onLogin(e,p)} disabled={loading}>{loading?'Signing in…':'🔐 Login'}</button>
        </div>
        <div style={{textAlign:'center',color:T.muted,fontSize:14}}>
          New student?{' '}<span style={{color:'#60a5fa',cursor:'pointer',fontWeight:600}} onClick={onReg}>Register here →</span>
        </div>
      </div>
    </div>
  )
}

function RegisterScreen({onReg,onBack,loading,error}) {
  const [f,setF]=useState({name:'',email:'',pass:'',confirm:''})
  const [err,setErr]=useState('')
  const up=k=>ev=>setF(x=>({...x,[k]:ev.target.value}))
  function go(){
    if(!f.name||!f.email||!f.pass) return setErr('All fields are required')
    if(f.pass!==f.confirm) return setErr('Passwords do not match')
    if(f.pass.length<6) return setErr('Password must be at least 6 characters')
    setErr(''); onReg(f.name,f.email,f.pass)
  }
  return (
    <div style={{...page,padding:'24px 16px'}}>
      <div style={{maxWidth:400,margin:'0 auto'}}>
        <button onClick={onBack} style={ghost}>← Back to Login</button>
        <h2 style={{fontWeight:800,fontSize:22,margin:'14px 0 12px'}}>Create Account</h2>
        <div style={Info}>ℹ️ After registering, contact the admin on WhatsApp, pay the monthly fee, and your account will be activated.</div>
        <div style={card}>
          {[['name','Full Name','text','Your full name'],['email','Email Address','email','you@email.com'],['pass','Password','password','Min. 6 characters'],['confirm','Confirm Password','password','Repeat your password']].map(([k,l,t,pl])=>(
            <div key={k}>
              <label style={{fontSize:13,color:T.muted,display:'block',marginBottom:4}}>{l}</label>
              <input style={inp} type={t} placeholder={pl} value={f[k]} onChange={up(k)} />
            </div>
          ))}
          {(err||error)&&<div style={Err}>{err||error}</div>}
          <button style={btn()} onClick={go} disabled={loading}>{loading?'Creating account…':'✅ Create Account'}</button>
        </div>
      </div>
    </div>
  )
}

function PendingScreen({onBack}) {
  const wa=()=>window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=Assalam%20o%20Alaikum!%20I%20registered%20on%20NexAcademy%20and%20want%20to%20activate%20my%20account.`)
  return (
    <div style={{...page,display:'flex',alignItems:'center',justifyContent:'center',padding:20}}>
      <div style={{textAlign:'center',maxWidth:380}}>
        <div style={{fontSize:64}}>⏳</div>
        <h2 style={{fontWeight:800,fontSize:22,margin:'12px 0 8px'}}>Account Created!</h2>
        <p style={{color:T.muted,lineHeight:1.7,marginBottom:20}}>Contact the admin on WhatsApp, pay, and your account will be activated within 24 hours.</p>
        <div style={{...card,textAlign:'left'}}>
          {['Pay via JazzCash or EasyPaisa','Send payment screenshot on WhatsApp','Account activated within 24 hours','Login again to access everything'].map((s,i)=>(
            <div key={i} style={{display:'flex',gap:10,marginBottom:8,fontSize:14}}>
              <span style={{color:T.green,fontWeight:700}}>✓</span><span>{s}</span>
            </div>
          ))}
        </div>
        <button style={btn(T.green)} onClick={wa}>💬 WhatsApp Admin Now</button>
        <div style={{marginTop:10}}><button style={btn('#263352')} onClick={onBack}>Back to Login</button></div>
      </div>
    </div>
  )
}

function ExpiredScreen({onLogout}) {
  const wa=()=>window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=Assalam%20o%20Alaikum!%20My%20NexAcademy%20subscription%20expired.%20I%20want%20to%20renew.`)
  return (
    <div style={{...page,display:'flex',alignItems:'center',justifyContent:'center',padding:20}}>
      <div style={{textAlign:'center',maxWidth:380}}>
        <div style={{fontSize:64}}>🔒</div>
        <h2 style={{fontWeight:800,fontSize:22,margin:'12px 0 8px'}}>Subscription Expired</h2>
        <p style={{color:T.muted,lineHeight:1.7,marginBottom:20}}>Your monthly subscription has ended. Renew to keep learning.</p>
        <button style={btn(T.green)} onClick={wa}>💬 Renew via WhatsApp</button>
        <div style={{marginTop:10}}><button style={btn('#263352')} onClick={onLogout}>Logout</button></div>
      </div>
    </div>
  )
}

function HomeTab({profile,days,onTab}) {
  return (
    <div>
      <div style={{...card,background:'linear-gradient(135deg,#16a34a18,#16a34a08)',border:`1px solid ${T.green}30`}}>
        <div style={{fontSize:20,marginBottom:6}}>✨ Welcome back, {profile?.full_name?.split(' ')[0]||'Student'}!</div>
        <div style={{color:T.muted,fontSize:14}}>Subscription: <span style={{color:days>7?T.green:T.gold,fontWeight:700}}>{days} days remaining</span></div>
      </div>
      <div style={{fontWeight:700,marginBottom:10}}>Quick Access</div>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10,marginBottom:14}}>
        {[{icon:'📰',label:'Dawn News',tab:'news',bg:'#1e3a8a'},{icon:'📝',label:'MCQ Practice',tab:'practice',bg:'#14532d'},{icon:'🏆',label:'Daily Quiz',tab:'quiz',bg:'#78350f'},{icon:'🔬',label:'8 Subjects',tab:'practice',bg:'#4c1d95'}].map((q,i)=>(
          <div key={i} onClick={()=>onTab(q.tab)} style={{background:q.bg+'30',border:`1px solid ${q.bg}55`,borderRadius:14,padding:'16px 14px',cursor:'pointer'}}>
            <div style={{fontSize:30,marginBottom:6}}>{q.icon}</div>
            <div style={{fontWeight:700,fontSize:14}}>{q.label}</div>
          </div>
        ))}
      </div>
      <div style={card}>
        <div style={{fontWeight:700,marginBottom:12}}>📌 CSS Tips</div>
        {['Read Dawn Opinion & Pakistan sections every day','Focus on last 6 months for Current Affairs','Write short notes while reading','Practice 20+ MCQs per subject daily'].map((t,i)=>(
          <div key={i} style={{display:'flex',gap:10,marginBottom:9,fontSize:13,color:T.muted}}>
            <span style={{color:T.gold,flexShrink:0}}>→</span><span>{t}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

function NewsTab() {
  return (
    <div>
      <h2 style={{fontWeight:800,fontSize:20,margin:'0 0 4px'}}>📰 Dawn News</h2>
      <p style={{color:T.muted,fontSize:14,marginBottom:16}}>Tap a section to read today's news</p>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10}}>
        {DAWN.map(d=>(
          <a key={d.name} href={d.url} target="_blank" rel="noopener" style={{...card,textDecoration:'none',color:T.text,display:'block',marginBottom:0}}>
            <div style={{fontSize:28,marginBottom:6}}>{d.icon}</div>
            <div style={{fontWeight:700,fontSize:14}}>{d.name}</div>
            <div style={{color:T.muted,fontSize:12}}>{d.desc}</div>
          </a>
        ))}
      </div>
      <div style={{...Info,marginTop:12}}>💡 Focus on the Opinion section — editorials are essential for CSS.</div>
    </div>
  )
}

function PracticeTab() {
  const [sub,setSub]=useState(null),[qs,setQs]=useState(null),[idx,setIdx]=useState(0)
  const [picked,setPicked]=useState(null),[score,setScore]=useState(0),[done,setDone]=useState(false)
  const [loading,setLoading]=useState(false),[error,setError]=useState('')
  async function start(s){
    setSub(s);setLoading(true);setError('')
    try{const d=await makeMCQs(s.name,5);setQs(d.questions);setIdx(0);setPicked(null);setScore(0);setDone(false)}
    catch{setError('Could not generate questions. Check internet and try again.');setSub(null)}
    setLoading(false)
  }
  const choose=i=>{if(picked!==null)return;setPicked(i);if(i===qs[idx].ans)setScore(s=>s+1)}
  const next=()=>{if(idx+1>=qs.length)setDone(true);else{setIdx(i=>i+1);setPicked(null)}}
  const reset=()=>{setSub(null);setQs(null);setDone(false);setPicked(null);setScore(0)}
  if(loading) return <div style={{textAlign:'center',paddingTop:70}}><div style={{fontSize:52}}>🤖</div><div style={{fontWeight:700,marginTop:12}}>AI is generating questions on {sub?.name}…</div></div>
  if(done&&qs) return (
    <div style={{textAlign:'center',paddingTop:40}}>
      <div style={{fontSize:72}}>{score>=4?'🏆':score>=3?'✅':'📚'}</div>
      <div style={{fontSize:32,fontWeight:800,margin:'10px 0 4px'}}>{score} / {qs.length}</div>
      <div style={{color:T.muted,marginBottom:24}}>{score>=4?'Excellent!':score>=3?'Good job!':'Keep practicing!'}</div>
      <button style={btn()} onClick={reset}>← Back to Subjects</button>
      <div style={{marginTop:10}}><button style={btn('#263352')} onClick={()=>start(sub)}>🔄 New Questions</button></div>
    </div>
  )
  if(qs){
    const q=qs[idx]
    return (
      <div>
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:10}}>
          <button onClick={reset} style={ghost}>← Subjects</button>
          <span style={{fontSize:13,color:T.muted}}>Q{idx+1}/{qs.length}</span>
        </div>
        <div style={{height:5,background:T.border,borderRadius:3,marginBottom:14}}>
          <div style={{height:'100%',background:T.green,borderRadius:3,width:`${((idx+1)/qs.length)*100}%`,transition:'width 0.3s'}}/>
        </div>
        <div style={{...card,marginBottom:10}}>
          <div style={{fontSize:11,color:T.gold,fontWeight:700,marginBottom:7,textTransform:'uppercase'}}>{sub?.name}</div>
          <div style={{fontSize:16,fontWeight:500,lineHeight:1.6}}>{q.q}</div>
        </div>
        <div style={{display:'flex',flexDirection:'column',gap:8}}>
          {q.opts.map((opt,i)=>{
            let bg=T.card2,bdr=T.border,col=T.text
            if(picked!==null){if(i===q.ans){bg='#14532d';bdr=T.green;col='#86efac'}else if(i===picked){bg=T.redDim;bdr=T.red;col='#fca5a5'}}
            return <button key={i} onClick={()=>choose(i)} style={{background:bg,border:`1px solid ${bdr}`,borderRadius:10,padding:'12px 14px',textAlign:'left',color:col,cursor:picked===null?'pointer':'default',fontSize:14,lineHeight:1.5}}>{opt}</button>
          })}
        </div>
        {picked!==null&&<><div style={{...Info,marginTop:10}}>💡 {q.exp}</div><button style={{...btn(),marginTop:8}} onClick={next}>{idx+1>=qs.length?'📊 See Results':'Next →'}</button></>}
        {error&&<div style={{...Err,marginTop:10}}>{error}</div>}
      </div>
    )
  }
  return (
    <div>
      <h2 style={{fontWeight:800,fontSize:20,margin:'0 0 4px'}}>📝 MCQ Practice</h2>
      <p style={{color:T.muted,fontSize:14,marginBottom:16}}>Choose a subject — AI creates 5 fresh questions</p>
      {error&&<div style={Err}>{error}</div>}
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10}}>
        {SUBJECTS.map(s=>(
          <div key={s.id} onClick={()=>start(s)} style={{...card,cursor:'pointer',marginBottom:0,textAlign:'center',padding:18}}>
            <div style={{fontSize:34,marginBottom:7}}>{s.icon}</div>
            <div style={{fontWeight:700,fontSize:13}}>{s.name}</div>
          </div>
        ))}
      </div>
    </div>
  )
}

function QuizTab() {
  const [phase,setPhase]=useState('select'),[sub,setSub]=useState(null)
  const [qs,setQs]=useState([]),[idx,setIdx]=useState(0)
  const [answers,setAns]=useState([]),[picked,setPicked]=useState(null)
  const [time,setTime]=useState(600),[loading,setLoading]=useState(false),[error,setError]=useState('')
  const tick=useRef()
  useEffect(()=>{
    if(phase==='quiz'){tick.current=setInterval(()=>setTime(t=>{if(t<=1){clearInterval(tick.current);setPhase('done');return 0}return t-1}),1000)}
    return()=>clearInterval(tick.current)
  },[phase])
  async function start(s){
    setSub(s);setLoading(true);setError('')
    try{const d=await makeMCQs(s.name,10);setQs(d.questions);setAns(new Array(d.questions.length).fill(null));setIdx(0);setPicked(null);setTime(600);setPhase('quiz')}
    catch{setError('Could not load quiz. Please try again.')}
    setLoading(false)
  }
  function pick(i){
    if(picked!==null)return;setPicked(i)
    const a=[...answers];a[idx]=i;setAns(a)
    setTimeout(()=>{if(idx+1>=qs.length){clearInterval(tick.current);setPhase('done')}else{setIdx(x=>x+1);setPicked(null)}},700)
  }
  const score=answers.filter((a,i)=>a===qs[i]?.ans).length
  const mm=String(Math.floor(time/60)).padStart(2,'0'),ss=String(time%60).padStart(2,'0')
  if(loading) return <div style={{textAlign:'center',paddingTop:70}}><div style={{fontSize:52}}>⏱️</div><div style={{fontWeight:700,marginTop:12}}>Preparing quiz…</div></div>
  if(phase==='select') return (
    <div>
      <h2 style={{fontWeight:800,fontSize:20,margin:'0 0 4px'}}>🏆 Daily Quiz</h2>
      <p style={{color:T.muted,fontSize:14,marginBottom:16}}>10 questions • 10 min timer</p>
      {error&&<div style={Err}>{error}</div>}
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10}}>
        {SUBJECTS.map(s=>(
          <div key={s.id} onClick={()=>start(s)} style={{...card,cursor:'pointer',marginBottom:0,textAlign:'center',padding:18}}>
            <div style={{fontSize:34,marginBottom:7}}>{s.icon}</div>
            <div style={{fontWeight:700,fontSize:13}}>{s.name}</div>
          </div>
        ))}
      </div>
    </div>
  )
  if(phase==='done') return (
    <div style={{textAlign:'center',paddingTop:40}}>
      <div style={{fontSize:72}}>{score>=8?'🏆':score>=6?'🥇':score>=4?'✅':'📚'}</div>
      <div style={{fontSize:32,fontWeight:800,margin:'10px 0 4px'}}>{score}/{qs.length}</div>
      <div style={{color:T.muted,marginBottom:16}}>{sub?.name} Complete</div>
      <div style={{...card,marginBottom:16}}>
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr 1fr',gap:8,textAlign:'center'}}>
          <div><div style={{fontSize:24,fontWeight:800,color:T.green}}>{score}</div><div style={{fontSize:12,color:T.muted}}>Correct</div></div>
          <div><div style={{fontSize:24,fontWeight:800,color:T.red}}>{qs.length-score}</div><div style={{fontSize:12,color:T.muted}}>Wrong</div></div>
          <div><div style={{fontSize:24,fontWeight:800,color:T.gold}}>{Math.round(score/qs.length*100)}%</div><div style={{fontSize:12,color:T.muted}}>Score</div></div>
        </div>
      </div>
      <button style={btn()} onClick={()=>setPhase('select')}>← Try Another</button>
    </div>
  )
  if(phase==='quiz'&&qs.length){
    const q=qs[idx]
    return (
      <div>
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:10}}>
          <span style={{fontWeight:700,fontSize:14}}>Q{idx+1}/{qs.length}</span>
          <span style={{background:time<60?T.redDim:T.card2,borderRadius:8,padding:'5px 12px',fontSize:14,fontWeight:800,color:time<60?'#fca5a5':T.text}}>⏱ {mm}:{ss}</span>
        </div>
        <div style={{height:5,background:T.border,borderRadius:3,marginBottom:14}}>
          <div style={{height:'100%',background:T.gold,borderRadius:3,width:`${((idx+1)/qs.length)*100}%`}}/>
        </div>
        <div style={{...card,marginBottom:10}}>
          <div style={{fontSize:11,color:T.gold,fontWeight:700,marginBottom:7,textTransform:'uppercase'}}>{sub?.name}</div>
          <div style={{fontSize:15,fontWeight:500,lineHeight:1.6}}>{q?.q}</div>
        </div>
        <div style={{display:'flex',flexDirection:'column',gap:8}}>
          {q?.opts.map((opt,i)=>(
            <button key={i} onClick={()=>pick(i)} style={{background:picked===i?'#1e3a5f':T.card2,border:`1px solid ${picked===i?T.blue:T.border}`,borderRadius:10,padding:'12px 14px',textAlign:'left',color:picked===i?'#93c5fd':T.text,cursor:picked===null?'pointer':'default',fontSize:14}}>{opt}</button>
          ))}
        </div>
        <div style={{display:'grid',gridTemplateColumns:'repeat(10,1fr)',gap:4,marginTop:14}}>
          {answers.map((a,i)=><div key={i} style={{height:5,borderRadius:3,background:i===idx?T.gold:a!==null?T.green:T.border}}/>)}
        </div>
      </div>
    )
  }
  return null
}

function Dashboard({profile,onLogout}) {
  const [tab,setTab]=useState('home')
  const days=profile?.subscription_end?Math.max(0,Math.ceil((new Date(profile.subscription_end)-new Date())/86400000)):0
  const tabs=[{id:'home',icon:'🏠',label:'Home'},{id:'news',icon:'📰',label:'News'},{id:'practice',icon:'📝',label:'MCQs'},{id:'quiz',icon:'🏆',label:'Quiz'}]
  return (
    <div style={page}>
      <div style={{background:T.card,padding:'13px 16px',borderBottom:`1px solid ${T.border}`,display:'flex',justifyContent:'space-between',alignItems:'center'}}>
        <div><div style={{fontWeight:800,fontSize:17}}>🎓 NexAcademy</div><div style={{fontSize:12,color:T.muted}}>Hi, {profile?.full_name?.split(' ')[0]||'Student'}</div></div>
        <div style={{textAlign:'right'}}>
          <div style={{fontSize:12,color:days>7?T.green:T.gold,fontWeight:700}}>{days} days left</div>
          <button style={{...ghost,fontSize:12}} onClick={onLogout}>Logout</button>
        </div>
      </div>
      <div style={{padding:'16px 16px 90px'}}>
        {tab==='home'    &&<HomeTab profile={profile} days={days} onTab={setTab}/>}
        {tab==='news'    &&<NewsTab/>}
        {tab==='practice'&&<PracticeTab/>}
        {tab==='quiz'    &&<QuizTab/>}
      </div>
      <nav style={{position:'fixed',bottom:0,left:0,right:0,background:T.card,borderTop:`1px solid ${T.border}`,display:'flex',zIndex:10}}>
        {tabs.map(t=>(
          <button key={t.id} onClick={()=>setTab(t.id)} style={{flex:1,background:'none',border:'none',padding:'10px 4px 12px',cursor:'pointer',color:tab===t.id?T.green:T.muted}}>
            <div style={{fontSize:22}}>{t.icon}</div>
            <div style={{fontSize:11,marginTop:2,fontWeight:tab===t.id?800:400}}>{t.label}</div>
          </button>
        ))}
      </nav>
    </div>
  )
}

function AdminPanel({token,onLogout}) {
  const [students,setStudents]=useState([]),[loading,setLoading]=useState(true)
  const [search,setSearch]=useState(''),[filter,setFilter]=useState('all')
  useEffect(()=>{load()},[])
  async function load(){setLoading(true);const d=await db.allProfiles(token);setStudents(Array.isArray(d)?d:[]);setLoading(false)}
  const isLive=s=>s.is_active&&s.subscription_end&&new Date(s.subscription_end)>new Date()
  const daysL=end=>!end?0:Math.max(0,Math.ceil((new Date(end)-new Date())/86400000))
  async function activate(s){const base=isLive(s)?new Date(s.subscription_end):new Date();const end=new Date(base);end.setDate(end.getDate()+30);await db.patch(s.id,{is_active:true,subscription_end:end.toISOString()},token);load()}
  async function deactivate(s){await db.patch(s.id,{is_active:false},token);load()}
  const all=students.filter(s=>!s.is_admin),active=all.filter(isLive).length
  let shown=all
  if(search) shown=shown.filter(s=>s.full_name?.toLowerCase().includes(search.toLowerCase())||s.email?.toLowerCase().includes(search.toLowerCase()))
  if(filter==='active') shown=shown.filter(isLive)
  if(filter==='pending') shown=shown.filter(s=>!isLive(s))
  return (
    <div style={page}>
      <div style={{background:T.card,padding:'13px 16px',borderBottom:`1px solid ${T.border}`,display:'flex',justifyContent:'space-between',alignItems:'center'}}>
        <div><div style={{fontWeight:800,fontSize:17}}>👑 Admin Panel</div><div style={{fontSize:12,color:T.muted}}>NexAcademy Management</div></div>
        <button style={ghost} onClick={onLogout}>Logout</button>
      </div>
      <div style={{padding:16}}>
        <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:10,marginBottom:14}}>
          {[{n:all.length,l:'Total',c:T.text},{n:active,l:'Active',c:T.green},{n:all.length-active,l:'Pending',c:T.gold}].map(({n,l,c})=>(
            <div key={l} style={{...card,textAlign:'center',marginBottom:0}}><div style={{fontSize:26,fontWeight:800,color:c}}>{n}</div><div style={{fontSize:11,color:T.muted,marginTop:2}}>{l}</div></div>
          ))}
        </div>
        <input style={{...inp,marginBottom:8}} placeholder="🔍 Search name or email…" value={search} onChange={e=>setSearch(e.target.value)}/>
        <div style={{display:'flex',gap:8,marginBottom:14}}>
          {['all','active','pending'].map(f=>(
            <button key={f} onClick={()=>setFilter(f)} style={{background:filter===f?T.green:T.card2,border:`1px solid ${filter===f?T.green:T.border}`,borderRadius:20,padding:'5px 14px',fontSize:13,color:filter===f?'#fff':T.muted,cursor:'pointer',textTransform:'capitalize'}}>{f}</button>
          ))}
          <button onClick={load} style={{...ghost,marginLeft:'auto',color:T.blue,fontSize:13}}>↻ Refresh</button>
        </div>
        {loading?<div style={{textAlign:'center',paddingTop:40,color:T.muted}}>Loading…</div>
        :shown.length===0?<div style={{textAlign:'center',paddingTop:40,color:T.muted}}>No students found</div>
        :shown.map(s=>{
          const live=isLive(s),d=daysL(s.subscription_end)
          return(
            <div key={s.id} style={{...card,marginBottom:10}}>
              <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:10}}>
                <div>
                  <div style={{fontWeight:700}}>{s.full_name||'—'}</div>
                  <div style={{fontSize:13,color:T.muted}}>{s.email}</div>
                  {live&&<div style={{fontSize:12,color:T.muted,marginTop:2}}>Expires: {new Date(s.subscription_end).toLocaleDateString()}</div>}
                </div>
                <span style={{background:live?T.greenDim:T.redDim,borderRadius:20,padding:'3px 10px',fontSize:12,color:live?'#86efac':'#fca5a5',flexShrink:0}}>{live?`${d}d left`:'Inactive'}</span>
              </div>
              <div style={{display:'flex',gap:8}}>
                <button onClick={()=>activate(s)} style={{...btn(live?'#1d4ed8':T.green,true),flex:1}}>{live?'🔄 Extend 30d':'✅ Activate 30d'}</button>
                {live&&<button onClick={()=>deactivate(s)} style={{...btn(T.red,true),flex:1}}>❌ Deactivate</button>}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default function NexAcademy() {
  const [view,setView]=useState('splash'),[sess,setSess]=useState(null)
  const [profile,setProfile]=useState(null),[loading,setLoading]=useState(false),[error,setError]=useState('')
  const devToken=useRef(Math.random().toString(36).slice(2,18))
  useEffect(()=>{
    try{const s=JSON.parse(localStorage.getItem('nex')||'null');if(s&&s.exp>Date.now()/1000){setSess(s);fetchProfile(s);return}}catch{}
    setTimeout(()=>setView('login'),1600)
  },[])
  useEffect(()=>{
    if(!sess||!['dashboard','admin'].includes(view))return
    const iv=setInterval(async()=>{
      try{const p=await db.getProfile(sess.uid,sess.token);if(p?.current_session_token&&p.current_session_token!==devToken.current)doLogout()}catch{}
    },30000)
    return()=>clearInterval(iv)
  },[sess,view])
  async function fetchProfile(s){
    setLoading(true)
    try{
      const p=await db.getProfile(s.uid,s.token)
      if(!p){setView('login');setLoading(false);return}
      setProfile(p)
      if(p.is_admin) setView('admin')
      else if(p.is_active&&p.subscription_end&&new Date(p.subscription_end)>new Date()) setView('dashboard')
      else if(p.subscription_end&&new Date(p.subscription_end)<new Date()) setView('expired')
      else setView('pending')
    }catch{setView('login')}
    setLoading(false)
  }
  async function doLogin(email,password){
    setLoading(true);setError('')
    try{
      const d=await db.signIn(email,password)
      if(d.error||!d.access_token){setError(d.error?.message||d.message||'Wrong email or password');setLoading(false);return}
      const s={uid:d.user.id,token:d.access_token,exp:d.expires_at}
      await db.patch(d.user.id,{current_session_token:devToken.current},d.access_token)
      try{localStorage.setItem('nex',JSON.stringify(s))}catch{}
      setSess(s);await fetchProfile(s)
    }catch{setError('Connection error. Check your internet.')}
    setLoading(false)
  }
  async function doRegister(name,email,password){
    setLoading(true);setError('')
    try{
      const d=await db.signUp(email,password,name)
      if(d.error){setError(d.error.message||'Registration failed');setLoading(false);return}
      setView('pending')
    }catch{setError('Connection error.')}
    setLoading(false)
  }
  async function doLogout(){
    if(sess)try{await db.signOut(sess.token)}catch{}
    try{localStorage.removeItem('nex')}catch{}
    setSess(null);setProfile(null);setError('');setView('login')
  }
  if(view==='splash') return <div style={{...page,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center'}}><div style={{fontSize:80}}>🎓</div><div style={{fontSize:30,fontWeight:800,marginTop:14}}>NexAcademy</div><div style={{color:T.muted,marginTop:6}}>CSS Pakistan Exam Preparation</div></div>
  if(view==='login')     return <LoginScreen    onLogin={doLogin}  onReg={()=>setView('register')} loading={loading} error={error}/>
  if(view==='register')  return <RegisterScreen onReg={doRegister} onBack={()=>setView('login')}   loading={loading} error={error}/>
  if(view==='pending')   return <PendingScreen  onBack={()=>setView('login')}/>
  if(view==='expired')   return <ExpiredScreen  onLogout={doLogout}/>
  if(view==='dashboard') return <Dashboard      profile={profile}  onLogout={doLogout}/>
  if(view==='admin')     return <AdminPanel     token={sess?.token} onLogout={doLogout}/>
  return null
}
