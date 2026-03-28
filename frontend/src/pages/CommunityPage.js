import React, { useEffect, useState } from 'react';
import api from '../utils/api';

const CommunityPage = () => {
  const [posts, setPosts]   = useState([]);
  const [form, setForm]     = useState({ title: '', content: '', category: 'general' });
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [sort, setSort]     = useState('latest');
  const [toast, setToast]   = useState('');

  useEffect(() => { fetchPosts(); }, [sort]);

  const fetchPosts = async () => {
    try {
      const { data } = await api.get(`/community/posts?sort=${sort}`);
      setPosts(data.posts);
    } catch (_) {} finally { setLoading(false); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title || !form.content) return;
    try {
      await api.post('/community/posts', form);
      setForm({ title:'', content:'', category:'general' });
      setShowForm(false);
      fetchPosts();
      showT('Post created! +25 XP 🎉');
    } catch (_) { showT('Failed to post.', true); }
  };

  const handleVote = async (id) => {
    try { await api.post(`/community/posts/${id}/vote`, { voteType: 'up' }); fetchPosts(); }
    catch(_) {}
  };

  const showT = (msg, err=false) => { setToast({msg,err}); setTimeout(()=>setToast(''),3000); };

  const categories = ['general','question','showcase','discussion','resources'];

  return (
    <div className="page-enter">
      {toast && <div className={`toast ${toast.err?'toast-error':'toast-success'}`}>{toast.msg}</div>}

      <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'1.5rem', flexWrap:'wrap', gap:'1rem'}}>
        <div style={{display:'flex', gap:'0.5rem'}}>
          {['latest','popular','views'].map(s => (
            <button key={s} className={`btn btn-sm ${sort===s?'btn-primary':'btn-outline'}`} onClick={()=>setSort(s)}>
              {s.charAt(0).toUpperCase()+s.slice(1)}
            </button>
          ))}
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? '✕ Cancel' : '✏️ New Post'}
        </button>
      </div>

      {showForm && (
        <div className="card" style={{marginBottom:'1.5rem'}}>
          <h3 style={{marginBottom:'1rem'}}>Create a Post</h3>
          <form onSubmit={handleSubmit} style={{display:'flex', flexDirection:'column', gap:'1rem'}}>
            <input placeholder="Post title..." value={form.title} onChange={e=>setForm(f=>({...f,title:e.target.value}))} />
            <textarea rows={4} placeholder="Share your thoughts, questions, or resources..." value={form.content} onChange={e=>setForm(f=>({...f,content:e.target.value}))} />
            <div style={{display:'flex', gap:'1rem', alignItems:'center'}}>
              <select value={form.category} onChange={e=>setForm(f=>({...f,category:e.target.value}))} style={{width:'auto'}}>
                {categories.map(c=><option key={c} value={c}>{c}</option>)}
              </select>
              <button className="btn btn-primary" type="submit">Post +25 XP</button>
            </div>
          </form>
        </div>
      )}

      {loading ? <div className="loading-center"><div className="spinner" /></div> : (
        <div style={{display:'flex', flexDirection:'column', gap:'1rem'}}>
          {posts.map(post => (
            <div key={post.id} className="card" style={{transition:'var(--transition)'}}>
              <div style={{display:'flex', justifyContent:'space-between', alignItems:'flex-start', gap:'1rem', flexWrap:'wrap'}}>
                <div style={{flex:1}}>
                  <div style={{display:'flex', alignItems:'center', gap:'0.5rem', marginBottom:'0.5rem', flexWrap:'wrap'}}>
                    <span className="badge badge-accent">{post.category}</span>
                    <span style={{fontSize:12, color:'var(--text-muted)'}}>by <strong>{post.author_name}</strong> · Lv.{post.author_level}</span>
                    <span style={{fontSize:12, color:'var(--text-muted)'}}>{new Date(post.created_at).toLocaleDateString()}</span>
                  </div>
                  <h3 style={{fontSize:16, marginBottom:'0.5rem'}}>{post.title}</h3>
                  <p style={{fontSize:14, color:'var(--text-secondary)', lineHeight:1.6}}>{post.content.slice(0,200)}{post.content.length>200?'...':''}</p>
                </div>
                <div style={{display:'flex', flexDirection:'column', alignItems:'center', gap:'0.25rem'}}>
                  <button className="btn btn-outline btn-sm" onClick={()=>handleVote(post.id)} style={{padding:'0.4rem 0.75rem'}}>
                    ▲
                  </button>
                  <strong style={{fontSize:16, color:'var(--accent-light)'}}>{post.upvotes}</strong>
                </div>
              </div>
              <div style={{display:'flex', gap:'1rem', marginTop:'0.75rem', paddingTop:'0.75rem', borderTop:'1px solid var(--border)', fontSize:13, color:'var(--text-muted)'}}>
                <span>💬 {post.comment_count} comments</span>
                <span>👁 {post.views} views</span>
              </div>
            </div>
          ))}
          {posts.length === 0 && (
            <div className="empty-state">
              <p style={{fontSize:40}}>💬</p>
              <p>No posts yet. Be the first to share something!</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
export default CommunityPage;