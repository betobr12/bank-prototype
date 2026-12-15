import React, { useEffect, useState } from 'react';
import { bankApi } from '../services/api';

export default function UsersPanel() {
    const [users, setUsers] = useState([]);
    const [searchName, setSearchName] = useState('');
    const [searchCpf, setSearchCpf] = useState('');
    const [loading, setLoading] = useState(false);
    const [feedback, setFeedback] = useState(null);

    const [form, setForm] = useState({
        name: '',
        cpf: '',
        phone: '',
        email: '',
        password: '',
    });

    const loadUsers = async (params = {}) => {
        setLoading(true);
        try {
            const res = await bankApi.listUsers(params);
            setUsers((res && res.user) || []);
        } catch {
            setFeedback({ type: 'error', text: 'Erro ao listar usuários.' });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadUsers();
    }, []);

    const handleSearch = (e) => {
        e.preventDefault();
        loadUsers({ name: searchName || undefined, cpf: searchCpf || undefined });
    };

    const handleCreateUser = async (e) => {
        e.preventDefault();
        setFeedback(null);
        try {
            const res = await bankApi.registerUser(form);
            if (res.error) {
                setFeedback({ type: 'error', text: res.error });
            } else {
                setFeedback({
                    type: 'success',
                    text: res.success || 'Usuário cadastrado com sucesso!',
                });
                setForm({ name: '', cpf: '', phone: '', email: '', password: '' });
                loadUsers();
            }
        } catch {
            setFeedback({ type: 'error', text: 'Erro ao cadastrar usuário.' });
        }
    };

    return (
        <div className="bwm-stack">
            <div className="bwm-page-header">
                <div>
                    <h2>Usuários do Sistema</h2>
                    <p>Consulte usuários cadastrados e registre novos acessos</p>
                </div>
            </div>

            {feedback && (
                <div className={`bwm-alert bwm-alert--${feedback.type}`}>
                    {feedback.text}
                </div>
            )}

            <div className="bwm-two-col">
                <div className="bwm-card">
                    <div className="bwm-card__header">
                        <h3>Pesquisar Usuários</h3>
                    </div>
                    <form onSubmit={handleSearch} className="bwm-form">
                        <div className="bwm-field">
                            <label>Nome</label>
                            <input
                                type="text"
                                value={searchName}
                                onChange={(e) => setSearchName(e.target.value)}
                            />
                        </div>
                        <div className="bwm-field">
                            <label>CPF</label>
                            <input
                                type="text"
                                value={searchCpf}
                                onChange={(e) => setSearchCpf(e.target.value)}
                            />
                        </div>
                        <button
                            type="submit"
                            className="bwm-btn bwm-btn--outline"
                            disabled={loading}
                        >
                            {loading ? 'Buscando...' : 'Buscar'}
                        </button>
                    </form>

                    <div className="bwm-table-wrap" style={{ marginTop: '1rem' }}>
                        <table className="bwm-table">
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Nome</th>
                                    <th>CPF</th>
                                    <th>E-mail</th>
                                </tr>
                            </thead>
                            <tbody>
                                {users.map((u) => (
                                    <tr key={u.id}>
                                        <td>{u.id}</td>
                                        <td>{u.name}</td>
                                        <td>{u.cpf}</td>
                                        <td>{u.email}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                <div className="bwm-card">
                    <div className="bwm-card__header">
                        <h3>Cadastrar Novo Usuário</h3>
                    </div>
                    <form onSubmit={handleCreateUser} className="bwm-form">
                        <div className="bwm-field">
                            <label>Nome</label>
                            <input
                                type="text"
                                value={form.name}
                                onChange={(e) => setForm({ ...form, name: e.target.value })}
                                required
                            />
                        </div>
                        <div className="bwm-field">
                            <label>CPF</label>
                            <input
                                type="text"
                                value={form.cpf}
                                onChange={(e) => setForm({ ...form, cpf: e.target.value })}
                                required
                            />
                        </div>
                        <div className="bwm-field">
                            <label>Telefone</label>
                            <input
                                type="text"
                                value={form.phone}
                                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                                required
                            />
                        </div>
                        <div className="bwm-field">
                            <label>E-mail</label>
                            <input
                                type="email"
                                value={form.email}
                                onChange={(e) => setForm({ ...form, email: e.target.value })}
                                required
                            />
                        </div>
                        <div className="bwm-field">
                            <label>Senha</label>
                            <input
                                type="password"
                                value={form.password}
                                onChange={(e) => setForm({ ...form, password: e.target.value })}
                                required
                            />
                        </div>
                        <button type="submit" className="bwm-btn bwm-btn--primary">
                            Registrar
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}
