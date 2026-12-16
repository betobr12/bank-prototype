import React, { useState } from 'react';
import { bankApi } from '../services/api';

export default function AccountPanel({
    user,
    accountId,
    onChangeAccountId,
    accountData,
    allAccounts = [],
    onRefresh,
}) {
    const isAdmin = Number(user && user.level_access_id) === 1;
    const [modalOpen, setModalOpen] = useState(false);
    const [modalLoading, setModalLoading] = useState(false);
    const [selectedAccount, setSelectedAccount] = useState(null);
    const [selectedSummary, setSelectedSummary] = useState(null);
    const [cpfCnpj, setCpfCnpj] = useState('');
    const [name, setName] = useState('');
    const [socialReason, setSocialReason] = useState('');
    const [fantasyName, setFantasyName] = useState('');
    const [loading, setLoading] = useState(false);
    const [feedback, setFeedback] = useState(null);

    const digitsOnly = cpfCnpj.replace(/\D/g, '');
    const isCompany = digitsOnly.length === 14;

    const handleOpenAccountModal = async (acc) => {
        setSelectedSummary(acc);
        setModalOpen(true);
        setModalLoading(true);
        onChangeAccountId(acc.account_id);
        try {
            const res = await bankApi.getAccount(acc.account_id);
            setSelectedAccount(res);
        } catch {
            setSelectedAccount(null);
        } finally {
            setModalLoading(false);
        }
    };

    const handleCreateAccount = async (e) => {
        e.preventDefault();
        setFeedback(null);
        setLoading(true);
        try {
            let payload;
            if (!isAdmin) {
                payload = {
                    cpf_cnpj: (user && user.cpf) || '',
                    name: (user && user.name) || '',
                };
            } else {
                payload = isCompany
                    ? {
                          cpf_cnpj: cpfCnpj,
                          social_reason: socialReason,
                          fantasy_name: fantasyName,
                      }
                    : {
                          cpf_cnpj: cpfCnpj,
                          name,
                      };
            }
            const res = await bankApi.createAccount(payload);
            if (res.error) {
                setFeedback({ type: 'error', text: res.error });
            } else {
                setFeedback({
                    type: 'success',
                    text: res.message || 'Conta cadastrada com sucesso!',
                });
                onRefresh();
            }
        } catch (err) {
            setFeedback({
                type: 'error',
                text:
                    (err.response && err.response.data && err.response.data.error) ||
                    'Erro ao criar conta.',
            });
        } finally {
            setLoading(false);
        }
    };

    const accounts = (accountData && accountData.data_account) || [];
    const rawCard = accountData && accountData.card;
    const card = Array.isArray(rawCard) ? rawCard[0] || null : rawCard || null;
    const hasAccount = accounts.length > 0;

    return (
        <div className="bwm-stack">
            <div className="bwm-page-header">
                <div>
                    <h2>Gestão de Conta</h2>
                    <p>
                        {isAdmin
                            ? 'Consulte os dados da conta ou abra uma nova conta PF/PJ'
                            : 'Dados do titular e abertura da sua conta'}
                    </p>
                </div>
            </div>

            <div className="bwm-card bwm-card--narrow">
                <div className="bwm-card__header">
                    <h3>{!isAdmin && hasAccount ? 'Dados da sua conta' : 'Abrir Nova Conta'}</h3>
                </div>

                {feedback && (
                    <div className={`bwm-alert bwm-alert--${feedback.type}`}>
                        {feedback.text}
                    </div>
                )}

                {!isAdmin ? (
                    hasAccount ? (
                        <div className="bwm-stack">
                            {accounts.map((acc) => (
                                <div key={acc.id} className="bwm-detail-box" style={{ marginTop: 0 }}>
                                    <div>
                                        <strong>Titular:</strong> {(user && user.name) || '-'}
                                    </div>
                                    <div>
                                        <strong>CPF:</strong> {(user && user.cpf) || acc.cpf_cnpj || '-'}
                                    </div>
                                    <div>
                                        <strong>ID da Conta:</strong> #{acc.id}
                                    </div>
                                    <div>
                                        <strong>Agência:</strong> {acc.agency}
                                    </div>
                                    <div>
                                        <strong>Conta:</strong> {acc.number_account}-{acc.digit}
                                    </div>
                                    <div>
                                        <strong>Tipo:</strong>{' '}
                                        {acc.type_id === 1 ? 'Company (PJ)' : 'Person (PF)'}
                                    </div>
                                    {card && card.number_card && (
                                        <div>
                                            <strong>Cartão:</strong> {card.number_card}
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    ) : (
                        <form onSubmit={handleCreateAccount} className="bwm-form">
                            <div className="bwm-detail-box" style={{ marginTop: 0 }}>
                                <div>
                                    <strong>Titular:</strong> {(user && user.name) || '-'}
                                </div>
                                <div>
                                    <strong>CPF:</strong> {(user && user.cpf) || '-'}
                                </div>
                            </div>
                            <button
                                type="submit"
                                className="bwm-btn bwm-btn--primary"
                                disabled={loading}
                            >
                                {loading ? 'Criando Conta...' : 'Criar Conta'}
                            </button>
                        </form>
                    )
                ) : (
                    <form onSubmit={handleCreateAccount} className="bwm-form">
                        <div className="bwm-field">
                            <label>CPF (11 dígitos) ou CNPJ (14 dígitos)</label>
                            <input
                                type="text"
                                placeholder="Informe o CPF ou CNPJ do titular"
                                value={cpfCnpj}
                                onChange={(e) => setCpfCnpj(e.target.value)}
                                required
                            />
                        </div>

                        {isCompany ? (
                            <>
                                <div className="bwm-field">
                                    <label>Razão Social</label>
                                    <input
                                        type="text"
                                        value={socialReason}
                                        onChange={(e) => setSocialReason(e.target.value)}
                                        required
                                    />
                                </div>
                                <div className="bwm-field">
                                    <label>Nome Fantasia</label>
                                    <input
                                        type="text"
                                        value={fantasyName}
                                        onChange={(e) => setFantasyName(e.target.value)}
                                        required
                                    />
                                </div>
                            </>
                        ) : (
                            <div className="bwm-field">
                                <label>Nome do Titular</label>
                                <input
                                    type="text"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    required
                                />
                            </div>
                        )}

                        <button
                            type="submit"
                            className="bwm-btn bwm-btn--primary"
                            disabled={loading}
                        >
                            {loading ? 'Criando Conta...' : 'Criar Conta'}
                        </button>
                    </form>
                )}
            </div>

            {isAdmin && (
                <div className="bwm-card">
                    <div className="bwm-card__header">
                        <h3>Contas Cadastradas - Todos os Usuários ({allAccounts.length})</h3>
                    </div>
                    {allAccounts.length === 0 ? (
                        <p className="bwm-empty">Nenhuma conta cadastrada no sistema.</p>
                    ) : (
                        <div className="bwm-table-wrap">
                            <table className="bwm-table">
                                <thead>
                                    <tr>
                                        <th>ID</th>
                                        <th>Titular</th>
                                        <th>CPF/CNPJ</th>
                                        <th>Agência</th>
                                        <th>Conta</th>
                                        <th>Saldo</th>
                                        <th>Ação</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {allAccounts.map((acc) => (
                                        <tr key={acc.account_id}>
                                            <td>#{acc.account_id}</td>
                                            <td>{acc.user_name || '-'}</td>
                                            <td>{acc.cpf_cnpj || '-'}</td>
                                            <td>{acc.agency}</td>
                                            <td>
                                                {acc.number_account}-{acc.digit}
                                            </td>
                                            <td
                                                className={
                                                    Number(acc.balance) >= 0
                                                        ? 'bwm-amount--pos'
                                                        : 'bwm-amount--neg'
                                                }
                                            >
                                                {Number(acc.balance || 0).toLocaleString('pt-BR', {
                                                    style: 'currency',
                                                    currency: 'BRL',
                                                })}
                                            </td>
                                            <td>
                                                <button
                                                    type="button"
                                                    className="bwm-btn bwm-btn--outline"
                                                    onClick={() => handleOpenAccountModal(acc)}
                                                >
                                                    Visualizar
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            )}

            {modalOpen && (
                <div
                    className="bwm-modal-backdrop"
                    onClick={() => setModalOpen(false)}
                >
                    <div
                        className="bwm-modal"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="bwm-modal__header">
                            <h3>
                                Detalhes da Conta #
                                {selectedSummary && selectedSummary.account_id}
                            </h3>
                            <button
                                type="button"
                                className="bwm-modal__close"
                                onClick={() => setModalOpen(false)}
                            >
                                ×
                            </button>
                        </div>

                        {modalLoading ? (
                            <p className="bwm-empty">Carregando dados da conta...</p>
                        ) : (
                            <div className="bwm-stack">
                                <div className="bwm-detail-box" style={{ marginTop: 0 }}>
                                    <div>
                                        <strong>Titular:</strong>{' '}
                                        {(selectedSummary && selectedSummary.user_name) || '-'}
                                    </div>
                                    <div>
                                        <strong>CPF/CNPJ:</strong>{' '}
                                        {(selectedSummary && selectedSummary.cpf_cnpj) || '-'}
                                    </div>
                                    <div>
                                        <strong>Agência:</strong>{' '}
                                        {(selectedSummary && selectedSummary.agency) || '-'}
                                    </div>
                                    <div>
                                        <strong>Conta:</strong>{' '}
                                        {selectedSummary
                                            ? `${selectedSummary.number_account}-${selectedSummary.digit}`
                                            : '-'}
                                    </div>
                                    <div>
                                        <strong>Saldo:</strong>{' '}
                                        {Number(
                                            (selectedSummary && selectedSummary.balance) || 0
                                        ).toLocaleString('pt-BR', {
                                            style: 'currency',
                                            currency: 'BRL',
                                        })}
                                    </div>
                                    <div>
                                        <strong>Cartão:</strong>{' '}
                                        {(() => {
                                            const raw = selectedAccount && selectedAccount.card;
                                            const c = Array.isArray(raw) ? raw[0] : raw;
                                            return c && c.number_card ? c.number_card : 'Não emitido';
                                        })()}
                                    </div>
                                </div>

                                <div>
                                    <h4 style={{ margin: '0 0 8px' }}>
                                        Movimentações ({(selectedAccount && selectedAccount.transactions && selectedAccount.transactions.length) || 0})
                                    </h4>
                                    {!selectedAccount ||
                                    !selectedAccount.transactions ||
                                    selectedAccount.transactions.length === 0 ? (
                                        <p className="bwm-empty">Nenhuma movimentação registrada.</p>
                                    ) : (
                                        <div className="bwm-table-wrap">
                                            <table className="bwm-table">
                                                <thead>
                                                    <tr>
                                                        <th>Data</th>
                                                        <th>Descrição</th>
                                                        <th>Valor</th>
                                                        <th>Saldo</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {selectedAccount.transactions.map((tx, idx) => (
                                                        <tr key={tx.id || idx}>
                                                            <td>{tx.date || tx.created_at || '-'}</td>
                                                            <td>{tx.description || '-'}</td>
                                                            <td
                                                                className={
                                                                    Number(tx.value) >= 0
                                                                        ? 'bwm-amount--pos'
                                                                        : 'bwm-amount--neg'
                                                                }
                                                            >
                                                                {Number(tx.value || 0).toLocaleString('pt-BR', {
                                                                    style: 'currency',
                                                                    currency: 'BRL',
                                                                })}
                                                            </td>
                                                            <td>
                                                                {Number(tx.balance || 0).toLocaleString('pt-BR', {
                                                                    style: 'currency',
                                                                    currency: 'BRL',
                                                                })}
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
