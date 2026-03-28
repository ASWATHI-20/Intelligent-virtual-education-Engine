import React, { useEffect, useState, useRef, useCallback } from 'react';
import api from '../utils/api';

const ExamsPage = () => {
  const [courses, setCourses]       = useState([]);
  const [activeExam, setActiveExam] = useState(null);
  const [questions, setQuestions]   = useState([]);
  const [answers, setAnswers]       = useState({});
  const [result, setResult]         = useState(null);
  const [timeLeft, setTimeLeft]     = useState(0);
  const [tabSwitches, setTabSwitches] = useState(0);
  const [violations, setViolations] = useState([]);
  const [attempts, setAttempts]     = useState([]);
  const [loading, setLoading]       = useState(false);
  const [view, setView]             = useState('list'); // 'list' | 'exam' | 'result'
  const timerRef = useRef(null);
  const webcamRef = useRef(null);
  const streamRef = useRef(null);

  useEffect(() => {
    api.get('/courses/my-courses').then(r => setCourses(r.data.courses)).catch(()=>{});
    api.get('/exams/attempts/my').then(r => setAttempts(r.data.attempts)).catch(()=>{});
  }, []);

  // Tab-switch detection
  useEffect(() => {
    if (view !== 'exam') return;
    const onBlur = () => {
      const msg = `Tab switch at ${new Date().toLocaleTimeString()}`;
      setTabSwitches(p => p + 1);
      setViolations(p => [...p, msg]);
    };
    window.addEventListener('blur', onBlur);
    return () => window.removeEventListener('blur', onBlur);
  }, [view]);

  const startExam = async (examId, duration) => {
    setLoading(true);
    try {
      const { data } = await api.get(`/exams/${examId}`);
      setActiveExam(data.exam);
      setQuestions(data.exam.questions);
      setAnswers({});
      setTabSwitches(0);
      setViolations([]);
      setResult(null);
      setTimeLeft(duration * 60);
      setView('exam');
      startTimer();
      startWebcam();
    } catch(e) { alert('Failed to load exam.'); }
    finally { setLoading(false); }
  };

  const startTimer = () => {
    clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setTimeLeft(t => { if (t <= 1) { clearInterval(timerRef.current); handleSubmit(true); return 0; } return t - 1; });
    }, 1000);
  };

  const startWebcam = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      streamRef.current = stream;
      if (webcamRef.current) webcamRef.current.srcObject = stream;
    } catch(_) {}
  };

  const stopWebcam = () => {
    if (streamRef.current) streamRef.current.getTracks().forEach(t => t.stop());
  };

  const handleSubmit = async (auto = false) => {
    clearInterval(timerRef.current);
    stopWebcam();
    if (!auto && Object.keys(answers).length < questions.length) {
      if (!window.confirm(`You have ${questions.length - Object.keys(answers).length} unanswered questions. Submit anyway?`)) return;
    }
    try {
      const { data } = await api.post(`/exams/${activeExam.id}/submit`, { answers, tabSwitches, violations });
      setResult(data.result);
      setView('result');
      api.get('/exams/attempts/my').then(r => setAttempts(r.data.attempts)).catch(()=>{});
    } catch(e) { alert('Submission failed.'); }
  };

  const formatTime = (s) => `${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`;

  if (view === 'exam' && activeExam) return (
    <div style={{maxWidth:800, margin:'0 auto'}} className="page-enter">
      {/* Exam header */}
      <div className="card" style={{marginBottom:'1rem', display:'flex', justifyContent:'space-between', alignItems:'center', flexWrap:'wrap', gap:'1rem'}}>
        <div>
          <h2 style={{fontSize:18}}>{activeExam.title}</h2>
          <p style={{fontSize:13, color:'var(--text-secondary)'}}>{Object.keys(answers).length}/{questions.length} answered</p>
        </div>
        <div style={{display:'flex', alignItems:'center', gap:'1rem'}}>
          <video ref={webcamRef} autoPlay muted style={{width:80, height:60, borderRadius:8, border:'2px solid var(--accent)', objectFit:'cover'}} />
          <div style={{textAlign:'center'}}>
            <p style={{fontSize:28, fontFamily:'var(--font-display)', fontWeight:800, color: timeLeft < 300 ? 'var(--danger)' : 'var(--accent-light)'}}>{formatTime(timeLeft)}</p>
            {tabSwitches > 0 && <p style={{fontSize:12, color:'var(--danger)'}}>⚠️ {tabSwitches} tab switch{tabSwitches>1?'es':''}</p>}
          </div>
        </div>
      </div>

      {/* Questions */}
      {questions.map((q, i) => (
        <div key={q.id} className="card" style={{marginBottom:'1rem', borderColor: answers[q.id] ? 'var(--accent2)' : 'var(--border)'}}>
          <p style={{fontWeight:600, marginBottom:'1rem', fontSize:15}}>Q{i+1}. {q.question_text} <span style={{color:'var(--text-muted)', fontSize:12}}>({q.marks} mark{q.marks>1?'s':''})</span></p>
          <div style={{display:'flex', flexDirection:'column', gap:'0.5rem'}}>
            {['a','b','c','d'].map(opt => (
              <label key={opt} style={{display:'flex', alignItems:'center', gap:'0.75rem', padding:'0.75rem 1rem', borderRadius:'var(--radius-sm)', border:`1px solid ${answers[q.id]===opt?'var(--accent)':'var(--border)'}`, background: answers[q.id]===opt?'var(--accent-glow)':'var(--bg-elevated)', cursor:'pointer', transition:'var(--transition)'}}>
                <input type="radio" name={`q-${q.id}`} value={opt} checked={answers[q.id]===opt} onChange={()=>setAnswers(a=>({...a,[q.id]:opt}))} style={{width:'auto'}} />
                <span style={{fontWeight:600, color:'var(--accent-light)', minWidth:20}}>{opt.toUpperCase()}.</span>
                <span style={{fontSize:14}}>{q[`option_${opt}`]}</span>
              </label>
            ))}
          </div>
        </div>
      ))}

      <button className="btn btn-primary btn-lg" onClick={()=>handleSubmit(false)} style={{width:'100%', justifyContent:'center'}}>
        Submit Exam
      </button>
    </div>
  );

  if (view === 'result' && result) return (
    <div style={{maxWidth:700, margin:'0 auto'}} className="page-enter">
      <div className="card" style={{textAlign:'center', padding:'2.5rem', background: result.passed ? 'linear-gradient(135deg, rgba(0,212,170,0.1), var(--bg-card))' : 'linear-gradient(135deg, rgba(255,92,92,0.1), var(--bg-card))'}}>
        <div style={{fontSize:64, marginBottom:'1rem'}}>{result.passed ? '🎉' : '📚'}</div>
        <h2 style={{fontSize:28, marginBottom:'0.5rem'}}>{result.passed ? 'Congratulations!' : 'Keep Practicing!'}</h2>
        <p style={{color:'var(--text-secondary)', marginBottom:'1.5rem'}}>You scored <strong style={{color: result.passed?'var(--accent2)':'var(--warning)'}}>{result.score}/{result.totalMarks}</strong> ({result.percentage}%)</p>
        <div style={{display:'flex', justifyContent:'center', gap:'1.5rem', flexWrap:'wrap', marginBottom:'1.5rem'}}>
          {[['🎯 Score', `${result.score}/${result.totalMarks}`], ['📊 Percentage', `${result.percentage}%`], ['⚡ XP Earned', `+${result.xpEarned}`], ['🔄 Tab Switches', result.tabSwitches]].map(([l,v])=>(
            <div key={l} style={{background:'var(--bg-elevated)', borderRadius:'var(--radius-sm)', padding:'1rem 1.5rem', minWidth:120}}>
              <p style={{fontSize:12, color:'var(--text-muted)'}}>{l}</p>
              <p style={{fontSize:22, fontWeight:800, fontFamily:'var(--font-display)', color:'var(--text-primary)'}}>{v}</p>
            </div>
          ))}
        </div>
        <div style={{display:'flex', gap:'1rem', justifyContent:'center'}}>
          <button className="btn btn-outline" onClick={() => setView('list')}>← Back to Exams</button>
          <button className="btn btn-primary" onClick={() => window.location.reload()}>Try Another</button>
        </div>
      </div>

      <div className="card" style={{marginTop:'1rem'}}>
        <h3 style={{marginBottom:'1rem'}}>📋 Detailed Results</h3>
        {result.detailedResults.map((r, i) => (
          <div key={i} style={{padding:'0.75rem', borderRadius:'var(--radius-sm)', background: r.correct?'rgba(0,212,170,0.08)':'rgba(255,92,92,0.08)', border:`1px solid ${r.correct?'var(--accent2)':'var(--danger)'}`, marginBottom:'0.75rem'}}>
            <p style={{fontSize:14, fontWeight:600, marginBottom:'0.4rem'}}>{r.correct?'✅':'❌'} Q{i+1}. {r.question}</p>
            <p style={{fontSize:13, color:'var(--text-secondary)'}}>Your answer: <strong style={{color: r.correct?'var(--accent2)':'var(--danger)'}}>{r.userAnswer?.toUpperCase() || 'Not answered'}</strong> · Correct: <strong style={{color:'var(--accent2)'}}>{r.correctAnswer.toUpperCase()}</strong></p>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="page-enter">
      <div style={{display:'grid', gridTemplateColumns:'1fr 340px', gap:'1.5rem', flexWrap:'wrap'}}>
        <div>
          <h3 style={{marginBottom:'1rem'}}>📝 Available Exams (from your enrolled courses)</h3>
          {courses.length === 0 ? (
            <div className="empty-state">
              <p style={{fontSize:36}}>📚</p>
              <p>Enroll in courses to unlock their exams.</p>
            </div>
          ) : courses.map(course => (
            <div key={course.id} className="card" style={{marginBottom:'1rem'}}>
              <h3 style={{fontSize:16, marginBottom:'0.5rem'}}>{course.title}</h3>
              <p style={{fontSize:13, color:'var(--text-muted)', marginBottom:'1rem'}}>{course.category} · {course.difficulty}</p>
              <button className="btn btn-primary btn-sm" onClick={() => startExam(course.id * 1, 45)} disabled={loading}>
                {loading ? 'Loading...' : '🚀 Start Exam'}
              </button>
            </div>
          ))}
        </div>

        <div>
          <h3 style={{marginBottom:'1rem'}}>📊 My Exam History</h3>
          {attempts.slice(0,8).map((a,i) => (
            <div key={i} className="card" style={{marginBottom:'0.75rem', padding:'1rem'}}>
              <p style={{fontSize:14, fontWeight:600, marginBottom:'0.25rem'}}>{a.exam_title}</p>
              <p style={{fontSize:12, color:'var(--text-muted)', marginBottom:'0.5rem'}}>{a.course_title}</p>
              <div style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
                <span className={`badge ${a.passed?'badge-success':'badge-danger'}`}>{a.passed?'Passed':'Failed'}</span>
                <span style={{fontSize:14, color:'var(--accent-light)', fontWeight:700}}>{a.score}/{a.total_marks}</span>
              </div>
            </div>
          ))}
          {attempts.length === 0 && <p style={{color:'var(--text-muted)', fontSize:14}}>No exam attempts yet.</p>}
        </div>
      </div>
    </div>
  );
};
export default ExamsPage;