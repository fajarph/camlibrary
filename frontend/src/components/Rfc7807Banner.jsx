import React from 'react';

export default function Rfc7807Banner({ problem, onClose }) {
  if (!problem) return null;

  return (
    <div style={{
      backgroundColor: '#fef2f2',
      border: '1px solid #fca5a5',
      borderRadius: '8px',
      padding: '1rem',
      marginBottom: '1.5rem',
      color: '#991b1b'
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h4 style={{ margin: 0, fontSize: '1rem', fontWeight: 700 }}>
          ⚠️ {problem.title || 'Terjadi Error'} ({problem.status || 500})
        </h4>
        <button onClick={onClose} style={{ background: 'none', border: 'none', fontSize: '1.2rem', cursor: 'pointer', color: '#991b1b' }}>×</button>
      </div>
      <p style={{ margin: '0.5rem 0 0', fontSize: '0.88rem' }}>{problem.detail}</p>
      {problem.type && (
        <code style={{ display: 'block', marginTop: '0.4rem', fontSize: '0.75rem', color: '#7f1d1d' }}>
          Type RFC 7807: {problem.type}
        </code>
      )}
    </div>
  );
}