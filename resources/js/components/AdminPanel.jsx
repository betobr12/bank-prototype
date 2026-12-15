import React, { useEffect, useState } from 'react';
import { bankApi } from '../services/api';

function formatCurrency(val) {
    const num = Number(val || 0);
    return num.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

export default function AdminPanel() {
    const [balances, setBalances] = useState([]);
    const [transactions, setTransactions] = useState([]);
    const [cardTransactions, setCardTransactions] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const loadAll = async () => {
        setLoading(true);
        setError('');
        try {
            const res = await bankApi.getAllTransactions();
            setBalances(res.balances || []);
            setTransactions(res.transactions || []);
            setCardTransactions(res.card_transactions || []);
        } catch (err) {
            setError(
                (err.response && err.response.data && err.response.data.error) ||
                    'Acesso restrito a usuários com nível gerencial (level_access_id = 1).'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadAll();
    }, []);

    return (
        <div className="bwm-stack">
            <div className="bwm-page-header">
                <div>
                    <h2>Gestão Global (Nível 1)</h2>
                    <p>Visão consolidada de todos os saldos e movimentações do sistema</p>
                </div>
                <button
                    type="button"
                    className="bwm-btn bwm-btn--outline"
                    onClick={loadAll}
                    disabled={loading}
                >
                    {loading ? 'Atualizando...' : 'Atualizar Tudo'}
                </button>
            </div>

            {error && <div className="bwm-alert bwm-alert--error">{error}</div>}

            <div className="bwm-card">
                <div className="bwm-card__header">
                    <h3>Saldos por Conta ({balances.length})</h3>
                </div>
                {balances.length === 0 ? (
                    <p className="bwm-empty">Nenhuma conta encontrada.</p>
                ) : (
                    <div className="bwm-table-wrap">
                        <table className="bwm-table">
                            <thead>
                                <tr>
                                    <th>Conta ID</th>
                                    <th>Titular</th>
                                    <th>CPF/CNPJ</th>
                                    <th>Agência / Conta</th>
                                    <th>Saldo</th>
                                </tr>
                            </thead>
                            <tbody>
                                {balances.map((b) => (
                                    <tr key={b.account_id}>
                                        <td>#{b.account_id}</td>
                                        <td>{b.user_name || '-'}</td>
                                        <td>{b.cpf_cnpj || '-'}</td>
                                        <td>
                                            {b.agency} / {b.number_account}-{b.digit}
                                        </td>
                                        <td
                                            className={
                                                Number(b.balance) >= 0
                                                    ? 'bwm-amount--pos'
                                                    : 'bwm-amount--neg'
                                            }
                                        >
                                            {formatCurrency(b.balance)}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            <div className="bwm-card">
                <div className="bwm-card__header">
                    <h3>Todas as Movimentações de Conta ({transactions.length})</h3>
                </div>
                {transactions.length === 0 ? (
                    <p className="bwm-empty">Nenhuma movimentação registrada.</p>
                ) : (
                    <div className="bwm-table-wrap">
                        <table className="bwm-table">
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Conta</th>
                                    <th>Usuário</th>
                                    <th>Tipo</th>
                                    <th>Descrição</th>
                                    <th>Data</th>
                                    <th>Valor</th>
                                    <th>Saldo</th>
                                </tr>
                            </thead>
                            <tbody>
                                {transactions.map((tx) => (
                                    <tr key={tx.id}>
                                        <td>{tx.id}</td>
                                        <td>#{tx.account_id}</td>
                                        <td>{tx.user_name || '-'}</td>
                                        <td>{tx.typtrnsctn_description || '-'}</td>
                                        <td>{tx.description || '-'}</td>
                                        <td>{tx.date || tx.created_at || '-'}</td>
                                        <td
                                            className={
                                                Number(tx.value) >= 0
                                                    ? 'bwm-amount--pos'
                                                    : 'bwm-amount--neg'
                                            }
                                        >
                                            {formatCurrency(tx.value)}
                                        </td>
                                        <td>{formatCurrency(tx.balance)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            <div className="bwm-card">
                <div className="bwm-card__header">
                    <h3>Todas as Movimentações de Cartão ({cardTransactions.length})</h3>
                </div>
                {cardTransactions.length === 0 ? (
                    <p className="bwm-empty">Nenhuma movimentação de cartão registrada.</p>
                ) : (
                    <div className="bwm-table-wrap">
                        <table className="bwm-table">
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Conta</th>
                                    <th>Usuário</th>
                                    <th>Cartão</th>
                                    <th>Estabelecimento</th>
                                    <th>Data</th>
                                    <th>Valor</th>
                                    <th>Saldo Fatura</th>
                                </tr>
                            </thead>
                            <tbody>
                                {cardTransactions.map((ct) => (
                                    <tr key={ct.id}>
                                        <td>{ct.id}</td>
                                        <td>#{ct.account_id}</td>
                                        <td>{ct.user_name || '-'}</td>
                                        <td>{ct.number_card || `#${ct.card_id}`}</td>
                                        <td>{ct.store || '-'}</td>
                                        <td>{ct.date || ct.created_at || '-'}</td>
                                        <td
                                            className={
                                                Number(ct.value) >= 0
                                                    ? 'bwm-amount--pos'
                                                    : 'bwm-amount--neg'
                                            }
                                        >
                                            {formatCurrency(ct.value)}
                                        </td>
                                        <td>{formatCurrency(ct.balance)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}
