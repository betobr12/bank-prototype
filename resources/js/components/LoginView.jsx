import React, { useState } from 'react';
import PortBankLogo from './PortBankLogo';
import { bankApi } from '../services/api';

export default function LoginView({ onLoginSuccess, onGoRegister }) {
    const [cpf, setCpf] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            const res = await bankApi.login({ cpf, password });
            if (res.error) {
                setError(res.error);
            } else if (res.user && res.user.token) {
                onLoginSuccess(res.user.token, res.user);
            } else {
                setError('Resposta inesperada do servidor.');
            }
        } catch (err) {
            setError(
                (err.response && err.response.data && err.response.data.error) ||
                    'Falha ao conectar ao servidor. Verifique se o backend está ativo.'
            );
        } finally {
            setLoading(false);
        }
    };

    const fillDemoCredentials = () => {
        setCpf('80715999052');
        setPassword('admin');
    };

    return (
        <div className="bwm-auth-page">
            <div className="bwm-auth-hero">
                <div className="bwm-auth-hero__content">
                    <PortBankLogo light />
                    <h1>Gerenciador Financeiro Digital</h1>
                    <p>
                        Controle completo de contas Pessoa Física e Jurídica, transferências,
                        pagamentos, recargas e cartões em um só lugar.
                    </p>
                    <div className="bwm-auth-highlights">
                        <div className="bwm-highlight-item">
                            <span className="bwm-dot" />
                            Autenticação segura OAuth2 (Laravel Passport)
                        </div>
                        <div className="bwm-highlight-item">
                            <span className="bwm-dot" />
                            Operações em tempo real na conta corrente
                        </div>
                        <div className="bwm-highlight-item">
                            <span className="bwm-dot" />
                            Gestão de cartões e faturas integrada
                        </div>
                    </div>
                </div>
            </div>

            <div className="bwm-auth-panel">
                <div className="bwm-auth-card">
                    <div className="bwm-auth-card__header">
                        <PortBankLogo light={false} />
                        <h2>Acesse sua conta</h2>
                        <p>Informe seu CPF e senha de acesso</p>
                    </div>

                    {error && <div className="bwm-alert bwm-alert--error">{error}</div>}

                    <form onSubmit={handleSubmit} className="bwm-form">
                        <div className="bwm-field">
                            <label htmlFor="login-cpf">CPF</label>
                            <input
                                id="login-cpf"
                                type="text"
                                placeholder="000.000.000-00"
                                value={cpf}
                                onChange={(e) => setCpf(e.target.value)}
                                required
                            />
                        </div>

                        <div className="bwm-field">
                            <label htmlFor="login-password">Senha</label>
                            <input
                                id="login-password"
                                type="password"
                                placeholder="Digite sua senha"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                        </div>

                        <button
                            type="submit"
                            className="bwm-btn bwm-btn--primary bwm-btn--full"
                            disabled={loading}
                        >
                            {loading ? 'Autenticando...' : 'Entrar no Web Manager'}
                        </button>
                    </form>

                    <div className="bwm-auth-footer">
                        <button
                            type="button"
                            className="bwm-link-btn"
                            onClick={fillDemoCredentials}
                        >
                            Preencher usuário seed (roberto)
                        </button>
                        <button
                            type="button"
                            className="bwm-link-btn"
                            onClick={onGoRegister}
                        >
                            Novo usuário? Cadastre-se
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
