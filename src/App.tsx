
import './App.css';
import { useState, useEffect } from 'react';

type User = {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  image: string;
};

function App() {
  const [search, setSearch] = useState('');
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (search.trim().length === 0) {
      setUsers([]);
      setError('');
      return;
    }

    const controller = new AbortController();
    setLoading(true);
    setError('');

    const timeoutId = setTimeout(() => {
      fetch(`https://dummyjson.com/users/search?q=${encodeURIComponent(search)}`, { signal: controller.signal })
        .then(res => {
          if (!res.ok) throw new Error('Erro na requisição');
          return res.json();
        })
        .then(data => {
          setUsers(data.users || []);
        })
        .catch(err => {
          if (err.name !== 'AbortError') setError('Erro ao buscar usuários');
        })
        .finally(() => setLoading(false));
    }, 500); // debounce de 500ms

    return () => {
      controller.abort();
      clearTimeout(timeoutId);
    };
  }, [search]);

  return (
    <div className="App" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: '50px' }}>
      <h1>API Busca Usuário</h1>
      <input
        type="text"
        placeholder="Buscar usuário..."
        value={search}
        onChange={e => setSearch(e.target.value)}
        style={{ padding: '10px', fontSize: '16px', width: '300px', marginTop: '20px', borderRadius: '5px', border: '1px solid #ccc' }}
      />
      {loading && <p style={{ marginTop: '20px' }}>Carregando...</p>}
      {error && <p style={{ color: 'red', marginTop: '20px' }}>{error}</p>}
      <ul style={{ listStyle: 'none', padding: 0, marginTop: '20px', width: '320px' }}>
        {users.map(user => (
          <li key={user.id} style={{ background: '#000000ff', marginBottom: '10px', padding: '10px', borderRadius: '5px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <img src={user.image} alt={user.firstName} style={{ width: '40px', height: '40px', borderRadius: '50%', marginRight: '15px' }} />
              <div>
                <strong>{user.firstName} {user.lastName}</strong><br />
                <span style={{ color: '#555' }}>{user.email}</span>
              </div>
            </div>
          </li>
        ))}
      </ul>
      {(!loading && users.length === 0 && search.trim().length > 0 && !error) && (
        <p style={{ marginTop: '20px' }}>Nenhum usuário encontrado.</p>
      )}
    </div>
  );
}

export default App;
