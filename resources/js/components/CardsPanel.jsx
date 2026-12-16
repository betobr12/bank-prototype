import React, { useState } from 'react';
import { bankApi } from '../services/api';

function formatCurrency(val) {
    const num = Number(val || 0);
    return num.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

export default function CardsPanel({ accountData, onRefresh }) {
    const [store, setStore] = useState('');
    const [purchaseValue, setPurchaseValue] = useState('');
    const [purchaseDesc, setPurchaseDesc] = useState('');

    const [payValue, setPayValue] = useState('');
    const [payDoc, setPayDoc] = useState('');
    const [payDesc, setPayDesc] = useState('');

    const [loading, setLoading] = useState(false);
    const [feedback, setFeedback] = useState(null);

    const rawCard = accountData && accountData.card;
    const card = Array.isArray(rawCard) ? rawCard[0] || null : rawCard || null;
    const cardTransactions = (accountData && accountData.card_transactions) || [];
    const currentCardBalance =
        cardTransactions.length > 0
            ? cardTransactions[cardTransactions.length - 1].balance
            : 0;

    const handleIssueCard = async () => {
        setFeedback(null);
        setLoading(true);
        try {
            const res = await bankApi.createCard();
            if (res.error) {
                setFeedback({ type: 'error', text: res.error });
            } else {
                setFeedback({
                    type: 'success',
                    text: res.success || 'Cartão emitido com sucesso!',
                });
                onRefresh();
            }
        } catch {
            setFeedback({ type: 'error', text: 'Erro ao solicitar cartão.' });
        } finally {
            setLoading(false);
        }
    };

    const handlePurchase = async (e) => {
        e.preventDefault();
        setFeedback(null);
        setLoading(true);
        try {
            const res = await bankApi.createCardTransaction({
                value: parseFloat(purchaseValue),
                store,
                description: purchaseDesc,
            });
            if (res.error) {
                setFeedback({ type: 'error', text: res.error });
            } else {
                setFeedback({
                    type: 'success',
                    text: res.success || 'Compra no cartão registrada!',
                });
                setPurchaseValue('');
                setStore('');
                setPurchaseDesc('');
                onRefresh();
            }
        } catch {
            setFeedback({ type: 'error', text: 'Erro ao registrar compra no cartão.' });
        } finally {
            setLoading(false);
        }
    };

    const handlePayCard = async (e) => {
        e.preventDefault();
        setFeedback(null);
        setLoading(true);
        try {
            const res = await bankApi.cardPay({
                value: parseFloat(payValue),
                document: payDoc,
                description: payDesc,
            });
            if (res.error) {
                setFeedback({ type: 'error', text: res.error });
            } else {
                setFeedback({
                    type: 'success',
                    text: res.success || 'Fatura do cartão paga com sucesso!',
                });
                setPayValue('');
                setPayDoc('');
                setPayDesc('');
                onRefresh();
            }
        } catch {
            setFeedback({ type: 'error', text: 'Erro ao pagar fatura do cartão.' });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="bwm-stack">
            <div className="bwm-page-header">
                <div>
                    <h2>Cartões PortBank</h2>
                    <p>Emissão de cartão, compras no crédito e pagamento de fatura</p>
                </div>
                <button
                    type="button"
                    className="bwm-btn bwm-btn--primary"
                    onClick={handleIssueCard}
                    disabled={loading}
                >
                    Solicitar Novo Cartão
                </button>
            </div>

            {feedback && (
                <div className={`bwm-alert bwm-alert--${feedback.type}`}>
                    {feedback.text}
                </div>
            )}

            <div className="bwm-two-col">
                <div className="bwm-credit-card-preview">
                    <div className="bwm-credit-card-preview__top">
                        <span>PortBank</span>
                        <span>CRÉDITO</span>
                    </div>
                    <div className="bwm-credit-card-preview__number">
                        {card && card.number_card ? card.number_card : '•••• •••• •••• ••••'}
                    </div>
                    <div className="bwm-credit-card-preview__bottom">
                        <span>{card ? 'Cartão Ativo' : 'Nenhum cartão emitido'}</span>
                        {card && card.account_id && <span>Conta #{card.account_id}</span>}
                    </div>
                </div>

                <div className="bwm-card">
                    <div className="bwm-card__header">
                        <h3>Dados do Cartão</h3>
                    </div>
                    {card ? (
                        <div className="bwm-detail-box" style={{ marginTop: 0 }}>
                            <div>
                                <strong>ID do Cartão:</strong> #{card.id}
                            </div>
                            <div>
                                <strong>Número:</strong> {card.number_card}
                            </div>
                            <div>
                                <strong>Conta Vinculada:</strong> #{card.account_id}
                            </div>
                            <div>
                                <strong>Emitido em:</strong> {card.created_at || '-'}
                            </div>
                            <div>
                                <strong>Saldo da Fatura:</strong>{' '}
                                <span
                                    className={
                                        Number(currentCardBalance) >= 0
                                            ? 'bwm-amount--pos'
                                            : 'bwm-amount--neg'
                                    }
                                >
                                    {formatCurrency(currentCardBalance)}
                                </span>
                            </div>
                        </div>
                    ) : (
                        <p className="bwm-empty">
                            Nenhum cartão emitido para esta conta. Clique em "Solicitar Novo Cartão".
                        </p>
                    )}
                </div>
            </div>

            <div className="bwm-two-col">
                <div className="bwm-card">
                    <div className="bwm-card__header">
                        <h3>Lançar Compra no Cartão</h3>
                    </div>
                    <form onSubmit={handlePurchase} className="bwm-form">
                        <div className="bwm-field">
                            <label>Estabelecimento</label>
                            <input
                                type="text"
                                value={store}
                                onChange={(e) => setStore(e.target.value)}
                                required
                            />
                        </div>
                        <div className="bwm-field">
                            <label>Valor (R$)</label>
                            <input
                                type="number"
                                step="0.01"
                                min="0.01"
                                value={purchaseValue}
                                onChange={(e) => setPurchaseValue(e.target.value)}
                                required
                            />
                        </div>
                        <div className="bwm-field">
                            <label>Descrição</label>
                            <input
                                type="text"
                                value={purchaseDesc}
                                onChange={(e) => setPurchaseDesc(e.target.value)}
                                required
                            />
                        </div>
                        <button
                            type="submit"
                            className="bwm-btn bwm-btn--primary"
                            disabled={loading}
                        >
                            Registrar Compra
                        </button>
                    </form>
                </div>

                <div className="bwm-card">
                    <div className="bwm-card__header">
                        <h3>Pagar Fatura do Cartão</h3>
                    </div>
                    <form onSubmit={handlePayCard} className="bwm-form">
                        <div className="bwm-field">
                            <label>Valor do Pagamento (R$)</label>
                            <input
                                type="number"
                                step="0.01"
                                min="0.01"
                                value={payValue}
                                onChange={(e) => setPayValue(e.target.value)}
                                required
                            />
                        </div>
                        <div className="bwm-field">
                            <label>Documento</label>
                            <input
                                type="text"
                                value={payDoc}
                                onChange={(e) => setPayDoc(e.target.value)}
                                required
                            />
                        </div>
                        <div className="bwm-field">
                            <label>Descrição</label>
                            <input
                                type="text"
                                value={payDesc}
                                onChange={(e) => setPayDesc(e.target.value)}
                                required
                            />
                        </div>
                        <button
                            type="submit"
                            className="bwm-btn bwm-btn--primary"
                            disabled={loading}
                        >
                            Pagar Fatura
                        </button>
                    </form>
                </div>
            </div>

            <div className="bwm-card">
                <div className="bwm-card__header">
                    <h3>Histórico do Cartão</h3>
                </div>
                {cardTransactions.length === 0 ? (
                    <p className="bwm-empty">Nenhuma transação de cartão registrada.</p>
                ) : (
                    <div className="bwm-table-wrap">
                        <table className="bwm-table">
                            <thead>
                                <tr>
                                    <th>Data</th>
                                    <th>Loja</th>
                                    <th>Valor</th>
                                    <th>Saldo Fatura</th>
                                </tr>
                            </thead>
                            <tbody>
                                {cardTransactions.map((ct, idx) => (
                                    <tr key={ct.id || idx}>
                                        <td>{ct.date || ct.created_at || '-'}</td>
                                        <td>{ct.store || '-'}</td>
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
