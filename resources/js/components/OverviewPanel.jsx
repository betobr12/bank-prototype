import React from 'react';

function formatCurrency(val) {
    const num = Number(val || 0);
    return num.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

export default function OverviewPanel({
    isAdmin,
    accountData,
    allMovimentations,
    accountId,
    onRefresh,
    onNavigate,
    loadingAccount,
}) {
    const accounts = (accountData && accountData.data_account) || [];
    const primaryAccount = accounts[0] || null;
    const transactions = isAdmin
        ? (allMovimentations && allMovimentations.transactions) || []
        : (accountData && accountData.transactions) || [];
    const cardTransactions = isAdmin
        ? (allMovimentations && allMovimentations.card_transactions) || []
        : (accountData && accountData.card_transactions) || [];
    const rawCard = accountData && accountData.card;
    const card = Array.isArray(rawCard) ? rawCard[0] || null : rawCard || null;

    const accountTransactions = (accountData && accountData.transactions) || [];
    const allBalances = (allMovimentations && allMovimentations.balances) || [];
    const totalAllBalances = allBalances.reduce(
        (sum, item) => sum + Number(item.balance || 0),
        0
    );
    const latestBalance =
        accountTransactions.length > 0
            ? accountTransactions[accountTransactions.length - 1].balance
            : 0;

    return (
        <div className="bwm-stack">
            <div className="bwm-page-header">
                <div>
                    <h2>Visão Geral da Conta</h2>
                    <p>Resumo consolidado de saldo, movimentações e cartão</p>
                </div>
                <button
                    type="button"
                    className="bwm-btn bwm-btn--outline"
                    onClick={onRefresh}
                    disabled={loadingAccount}
                >
                    {loadingAccount ? 'Atualizando...' : 'Atualizar Extrato'}
                </button>
            </div>

            <div className="bwm-kpi-grid">
                <div className="bwm-card bwm-card--highlight">
                    <span className="bwm-kpi-label">Saldo Disponível (Conta #{accountId})</span>
                    <strong className="bwm-kpi-value">{formatCurrency(latestBalance)}</strong>
                    <span className="bwm-kpi-meta">
                        {primaryAccount
                            ? `Agência ${primaryAccount.agency} • Conta ${primaryAccount.number_account}-${primaryAccount.digit}`
                            : 'Nenhuma conta carregada'}
                    </span>
                </div>

                {isAdmin && (
                    <div className="bwm-card bwm-card--highlight">
                        <span className="bwm-kpi-label">Saldo Disponível (Admin)</span>
                        <strong className="bwm-kpi-value">
                            {formatCurrency(totalAllBalances)}
                        </strong>
                        <span className="bwm-kpi-meta">
                            Soma consolidada de {allBalances.length} conta(s)
                        </span>
                    </div>
                )}

                <div className="bwm-card">
                    <span className="bwm-kpi-label">Movimentações</span>
                    <strong className="bwm-kpi-value">{transactions.length}</strong>
                    <span className="bwm-kpi-meta">Lançamentos registrados</span>
                </div>

                <div className="bwm-card">
                    <span className="bwm-kpi-label">Cartão Vinculado</span>
                    <strong className="bwm-kpi-value bwm-kpi-value--sm">
                        {card && card.number_card ? card.number_card : 'Não emitido'}
                    </strong>
                    <span className="bwm-kpi-meta">
                        {cardTransactions.length} compras no cartão
                    </span>
                </div>
            </div>

            <div className="bwm-card">
                <div className="bwm-card__header">
                    <h3>Acesso Rápido</h3>
                </div>
                <div className="bwm-quick-actions">
                    <button
                        type="button"
                        className="bwm-quick-btn"
                        onClick={() => onNavigate('deposit')}
                    >
                        <span>+</span> Depositar
                    </button>
                    <button
                        type="button"
                        className="bwm-quick-btn"
                        onClick={() => onNavigate('transfer')}
                    >
                        <span>⇄</span> Transferir
                    </button>
                    <button
                        type="button"
                        className="bwm-quick-btn"
                        onClick={() => onNavigate('bill')}
                    >
                        <span>☰</span> Pagar Conta
                    </button>
                    <button
                        type="button"
                        className="bwm-quick-btn"
                        onClick={() => onNavigate('recharge')}
                    >
                        <span>📱</span> Recarga Celular
                    </button>
                    <button
                        type="button"
                        className="bwm-quick-btn"
                        onClick={() => onNavigate('cards')}
                    >
                        <span>💳</span> Cartões
                    </button>
                    {isAdmin && (
                        <button
                            type="button"
                            className="bwm-quick-btn"
                            onClick={() => onNavigate('admin')}
                        >
                            <span>📊</span> Todas as Movimentações
                        </button>
                    )}
                </div>
            </div>

            <div className="bwm-card">
                <div className="bwm-card__header">
                    <h3>
                        {isAdmin
                            ? `Movimentações de Todos os Usuários (${transactions.length})`
                            : 'Últimas Transações'}
                    </h3>
                </div>
                {transactions.length === 0 ? (
                    <p className="bwm-empty">
                        {isAdmin
                            ? 'Nenhuma movimentação registrada no sistema.'
                            : `Nenhuma transação encontrada para a conta #${accountId}.`}
                    </p>
                ) : (
                    <div className="bwm-table-wrap">
                        <table className="bwm-table">
                            <thead>
                                <tr>
                                    {isAdmin && <th>Conta</th>}
                                    {isAdmin && <th>Usuário</th>}
                                    <th>Data</th>
                                    {isAdmin && <th>Tipo</th>}
                                    <th>Descrição</th>
                                    <th>Documento</th>
                                    <th>Valor</th>
                                    <th>Saldo</th>
                                </tr>
                            </thead>
                            <tbody>
                                {transactions.map((tx, idx) => (
                                    <tr key={tx.id || idx}>
                                        {isAdmin && <td>#{tx.account_id}</td>}
                                        {isAdmin && <td>{tx.user_name || '-'}</td>}
                                        <td>{tx.date || tx.created_at || '-'}</td>
                                        {isAdmin && <td>{tx.typtrnsctn_description || '-'}</td>}
                                        <td>{tx.description || '-'}</td>
                                        <td>{tx.document || '-'}</td>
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

            {isAdmin && (
                <div className="bwm-card">
                    <div className="bwm-card__header">
                        <h3>
                            Movimentações de Cartão de Todos os Usuários ({cardTransactions.length})
                        </h3>
                    </div>
                    {cardTransactions.length === 0 ? (
                        <p className="bwm-empty">Nenhuma movimentação de cartão registrada.</p>
                    ) : (
                        <div className="bwm-table-wrap">
                            <table className="bwm-table">
                                <thead>
                                    <tr>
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
                                    {cardTransactions.map((ct, idx) => (
                                        <tr key={ct.id || idx}>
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
            )}
        </div>
    );
}
