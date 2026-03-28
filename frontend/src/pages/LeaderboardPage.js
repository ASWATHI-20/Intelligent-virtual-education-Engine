import React, { useEffect, useState } from 'react';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';

const LeaderboardPage = () => {
  const [board, setBoard] = useState([]);
  const [myRank, setMyRank] = useState(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    Promise.all([api.get('/leaderboard'), api.get('/leaderboard/my-rank')])
      .then(([lb, mr]) => { setBoard(lb.data.leaderboard); setMyRank(mr.data); })
      .catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-center"><div className="spinner" /></div>;

  return (
    <div className="page-enter" style={{maxWidth:800, margin:'0 auto'}}>
      {myRank && (
        <div className="card" style={{marginBottom:'1.5rem', display:'flex', alignItems:'center', justifyContent:'space-between', background:'linear-gradient(135deg, var(--accent-glow), var(--accent2-glow))'}}>
          <div>
            <p style={{fontSize:13, color:'var(--text-secondary)'}}>Your Global Rank</p>
            <h2 style={{fontSize:36, fontFamily:'var(--font-display)'}}>#{myRank.rank}</h2>
          </div>
          <div style={{textAlign:'right'}}>
            <p style={{color:'var(--accent-light)', fontWeight:700}}>⚡ {myRank.user?.xp_points} XP</p>
            <p style={{color:'var(--text-secondary)', fontSize:13}}>Level {myRank.user?.level}</p>
          </div>
        </div>
      )}
      <div className="card" style={{padding:0, overflow:'hidden'}}>
        <table style={{width:'100%', borderCollapse:'collapse'}}>
          <thead>
            <tr style={{borderBottom:'1px solid var(--border)'}}>
              {['Rank','Name','Level','XP','Streak','Badge'].map(h => (
                <th key={h} style={{padding:'1rem', textAlign:'left', fontSize:12, color:'var(--text-muted)', fontWeight:600, textTransform:'uppercase'}}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {board.map(u => (
              <tr key={u.id} style={{borderBottom:'1px solid var(--border)', background: u.id === user?.id ? 'var(--accent-glow)' : 'transparent', transition:'var(--transition)'}}>
                <td style={{padding:'1rem', fontFamily:'var(--font-display)', fontWeight:800, fontSize:18, color: u.rank <= 3 ? 'var(--warning)' : 'var(--text-secondary)'}}>
                  {u.rank === 1 ? '🥇' : u.rank === 2 ? '🥈' : u.rank === 3 ? '🥉' : `#${u.rank}`}
                </td>
                <td style={{padding:'1rem'}}>
                  <div style={{display:'flex', alignItems:'center', gap:'0.75rem'}}>
                    <div style={{width:36, height:36, borderRadius:'50%', background:'var(--bg-elevated)', border:'2px solid var(--accent)', display:'flex', alignItems:'center', justifyContent:'center', fontWeight:700, fontSize:14, color:'var(--accent-light)'}}>
                      {u.name?.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p style={{fontWeight:600, fontSize:14}}>{u.name} {u.id === user?.id ? '(You)' : ''}</p>
                      <p style={{fontSize:12, color:'var(--text-muted)'}}>{u.courses_completed} courses completed</p>
                    </div>
                  </div>
                </td>
                <td style={{padding:'1rem', color:'var(--accent2)', fontWeight:700}}>Lv.{u.level}</td>
                <td style={{padding:'1rem', color:'var(--accent-light)', fontWeight:700}}>⚡ {u.xp_points}</td>
                <td style={{padding:'1rem', color:'var(--warning)'}}>🔥 {u.streak}</td>
                <td style={{padding:'1rem'}}><span className="badge badge-accent" style={{borderColor: u.badge?.color, color: u.badge?.color, background: `${u.badge?.color}22`}}>{u.badge?.label}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
export default LeaderboardPage;