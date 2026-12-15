import React, { useState } from 'react';
import PortBankLogo from './PortBankLogo';
import { bankApi } from '../services/api';

export default function RegisterUserView({ onBackToLogin }) {
    const [form, setForm] = useState({
        name: '',
        cpf: '',
        phone: '',
        email: '',
        password: '',
    });
    const [loading, setLoading] = useState(false);
    const [feedback, setFeedback] = useState(null);

    const handleChange = (field) => (e) => {
        setForm((prev) => ({ ...prev, [field]: e.target.value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setFeedback(null);
        setLoading(true);
        try {
            const res = await bankApi.registerUser(form);
            if (res.error) {
                setFeedback({ type: 'error', text: res.error });
            } else {
                setFeedback({
                    type: 'success',
                    text: res.success || 'Usuário registrado com sucesso!',
                });
            }
        } catch (err) {
            setFeedback({
                type: 'error',
                text:
                    (err.response && err.response.data && err.response.data.error) ||
                    'Erro ao registrar usuário. Nota: o endpoint /users/register exige autenticação se protegido no backend.',
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="bwm-auth-page">
            <div className="bwm-auth-hero">
                <div className="bwm-auth-hero__content">
                    <PortBankLogo light />
                    <h1>Cadastro de Usuário</h1>
                    <p>Crie um acesso para gerenciar contas, cartões e movimentações financeiras.</p>
                </div>
            </div>

            <div className="bwm-auth-panel">
                <div className="bwm-auth-card">
                    <div className="bwm-auth-card__header">
                        <PortBankLogo light={false} />
                        <h2>Novo Cadastro</h2>
                    </div>

                    {feedback && (
                        <div className={`bwm-alert bwm-alert--${feedback.type}`}>
                            {feedback.text}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="bwm-form">
                        <div className="bwm-field">
                            <label>Nome completo</label>
                            <input
                                type="text"
                                value={form.name}
                                onChange={handleChange('name')}
                                required
                            />
                        </div>
                        <div className="bwm-field">
                            <label>CPF</label>
                            <input
                                type="text"
                                placeholder="Somente números"
                                value={form.cpf}
                                onChange={handleChange('cpf')}
                                required
                            />
                        </div>
                        <div className="bwm-field">
                            <label>Telefone (máx. 11 dígitos)</label>
                            <input
                                type="text"
                                placeholder="11999999999"
                                value={form.phone}
                                onChange={handleChange('phone')}
                                required
                            />
                        </div>
                        <div className="bwm-field">
                            <label>E-mail</label>
                            <input
                                type="email"
                                value={form.email}
                                onChange={handleChange('email')}
                                required
                            />
                        </div>
                        <div className="bwm-field">
                            <label>Senha (mín. 4 caracteres)</label>
                            <input
                                type="password"
                                value={form.password}
                                onChange={handleChange('password')}
                                required
                            />
                        </div>

                        <button
                            type="submit"
                            className="bwm-btn bwm-btn--primary bwm-btn--full"
                            disabled={loading}
                        >
                            {loading ? 'Enviando...' : 'Registrar Usuário'}
                        </button>
                    </form>

                    <div className="bwm-auth-footer">
                        <button
                            type="button"
                            className="bwm-link-btn"
                            onClick={onBackToLogin}
                        >
                            Voltar para o Login
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
