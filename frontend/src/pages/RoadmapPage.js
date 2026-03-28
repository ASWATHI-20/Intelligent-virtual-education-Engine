import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import './Roadmap.css';

const goals = ['Web Developer', 'Data Scientist', 'Mobile Developer', 'DevOps Engineer', 'UI/UX Designer', 'Cybersecurity Analyst'];

const RoadmapPage = () => {
  const [form, setForm]       = useState({ goal: '', skillLevel: 'beginner', timeAvailablePerWeek: 15 });
  const [roadmap, setRoadmap] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saved, setSaved]     = useState([]);
  const [error, setError]     = useState('');
  const [expanded, setExpanded] = useState(null);

  useEffect(() => {
    api.get('/roadmap/my-roadmaps').then(r => setSaved(r.data.roadmaps)).catch(()=>{});
  }, []);

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!form.goal) { setError('Please enter or select a learning goal.'); return; }
    setLoading(true); setError('');
    try {
      const { data } = await api.post('/roadmap/generate', form);
      setRoadmap(data.roadmap);
      setSaved(prev => [{ id: data.roadmapId, goal: form.goal, skill_level: form.skillLevel, created_at: new Date() }, ...prev]);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to generate roadmap.');
    } finally { setLoading(false); }
  };

  const loadSaved = async (id) => {
    try {
      const { data } = await api.get(`/roadmap/${id}`);
      setRoadmap({ ...data.roadmap.roadmap_data, id: data.roadmap.id, goal: data.roadmap.goal });
    } catch (_) {}
  };

  return (
    <div className="roadmap-page page-enter">
      <div className="roadmap-layout">
        {/* Generator panel */}
        <div className="roadmap-generator">
          <div className="card">
            <h2 className="gen-title">🗺️ Generate Your Roadmap</h2>
            <p className="gen-subtitle">Tell us your goal and skill level — IVEE will build you a personalised learning path.</p>

            {error && <div className="alert alert-error">{error}</div>}

            <form onSubmit={handleGenerate} className="gen-form">
              <div className="form-group">
                <label>Learning Goal</label>
                <input
                  value={form.goal}
                  onChange={e => setForm(f => ({ ...f, goal: e.target.value }))}
                  placeholder="e.g. Web Developer, Data Scientist..."
                />
              </div>

              <div className="goal-chips">
                {goals.map(g => (
                  <button
                    key={g} type="button"
                    className={`goal-chip ${form.goal === g ? 'active' : ''}`}
                    onClick={() => setForm(f => ({ ...f, goal: g }))}
                  >{g}</button>
                ))}
              </div>

              <div className="form-group">
                <label>Current Skill Level</label>
                <select value={form.skillLevel} onChange={e => setForm(f => ({ ...f, skillLevel: e.target.value }))}>
                  <option value="beginner">🌱 Beginner – Just starting out</option>
                  <option value="intermediate">⚡ Intermediate – Know the basics</option>
                  <option value="advanced">🔥 Advanced – Looking to specialise</option>
                </select>
              </div>

              <div className="form-group">
                <label>Hours available per week: <strong style={{color:'var(--accent-light)'}}>{form.timeAvailablePerWeek}h</strong></label>
                <input
                  type="range" min="5" max="40" step="5"
                  value={form.timeAvailablePerWeek}
                  onChange={e => setForm(f => ({ ...f, timeAvailablePerWeek: +e.target.value }))}
                  className="range-slider"
                />
                <div className="range-labels"><span>5h</span><span>40h</span></div>
              </div>

              <button className="btn btn-primary btn-lg" type="submit" disabled={loading} style={{width:'100%',justifyContent:'center'}}>
                {loading ? '⏳ Generating...' : '✨ Generate Roadmap'}
              </button>
            </form>
          </div>

          {/* Saved roadmaps */}
          {saved.length > 0 && (
            <div className="card" style={{marginTop:'1rem'}}>
              <h3 style={{marginBottom:'1rem',fontSize:'15px'}}>📋 Saved Roadmaps</h3>
              {saved.map(r => (
                <div key={r.id} className="saved-roadmap" onClick={() => loadSaved(r.id)}>
                  <div>
                    <p className="saved-goal">{r.goal}</p>
                    <p className="saved-meta">{r.skill_level} · {new Date(r.created_at).toLocaleDateString()}</p>
                  </div>
                  <span className="text-accent">Load →</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Roadmap display */}
        <div className="roadmap-display">
          {!roadmap ? (
            <div className="roadmap-placeholder">
              <div className="placeholder-icon">🗺️</div>
              <h3>Your roadmap will appear here</h3>
              <p>Fill in the form and click Generate to create a personalised learning path.</p>
            </div>
          ) : (
            <div className="roadmap-result">
              <div className="roadmap-header">
                <div>
                  <h2>{roadmap.title}</h2>
                  <div className="roadmap-chips">
                    <span className="badge badge-accent">⏱ {roadmap.estimatedTime}</span>
                    <span className="badge badge-success">{roadmap.phases?.length} Phases</span>
                  </div>
                </div>
              </div>

              {roadmap.note && <div className="alert alert-info">{roadmap.note}</div>}

              <div className="phases-list">
                {roadmap.phases?.map((phase, idx) => (
                  <div key={idx} className={`phase-card ${expanded === idx ? 'expanded' : ''}`}>
                    <div className="phase-header" onClick={() => setExpanded(expanded === idx ? null : idx)}>
                      <div className="phase-num">{phase.phase}</div>
                      <div className="phase-meta">
                        <h3>{phase.title}</h3>
                        <span className="phase-duration">⏱ {phase.duration}</span>
                      </div>
                      <span className="phase-toggle">{expanded === idx ? '▲' : '▼'}</span>
                    </div>

                    {expanded === idx && (
                      <div className="phase-body">
                        <div className="phase-section">
                          <h4>📌 Topics</h4>
                          <ul>{phase.topics.map((t,i) => <li key={i}>{t}</li>)}</ul>
                        </div>
                        <div className="phase-section">
                          <h4>📚 Resources</h4>
                          <div className="resource-chips">
                            {phase.resources.map((r,i) => <span key={i} className="resource-chip">{r}</span>)}
                          </div>
                        </div>
                        <div className="phase-project">
                          <span>🚀 Project:</span> {phase.project}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default RoadmapPage;