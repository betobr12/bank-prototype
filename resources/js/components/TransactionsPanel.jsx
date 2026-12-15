import React, { useState } from 'react';
import { bankApi } from '../services/api';

const MODE_META = {
    deposit: {
        title: 'Depósito em Conta',
        subtitle: 'Adicione saldo na conta corrente autenticada',
        button: 'Confirmar Depósito',
    },
    transfer: {
        title: 'Transferência Bancária',
        subtitle: 'Envie valores para outra conta cadastrada',
        button: 'Realizar Transferência',
    },
    bill: {
        title: 'Pagamento de Contas',
        subtitle: 'Pague boletos e faturas usando o saldo da conta',
        button: 'Efetuar Pagamento',
    },
    recharge: {
        title: 'Recarga de Celular',
        subtitle: 'Recarregue seu telefone pré-pago diretamente pelo saldo',
        button: 'Confirmar Recarga',
    },
};

export default function TransactionsPanel({ mode, onTransactionDone }) {
    const meta = MODE_META[mode] || MODE_META.deposit;
    const [value, setValue] = useState('');
    const [document, setDocument] = useState('');
    const [description, setDescription] = useState('');
    const [phone, setPhone] = useState('');
    const [cpfCnpj, setCpfCnpj] = useState('');
    const [agency, setAgency] = useState('1');
    const [numberAccount, setNumberAccount] = useState('');
    const [loading, setLoading] = useState(false);
    const [feedback, setFeedback] = useState(null);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setFeedback(null);
        setLoading(true);
        try {
            let res;
            const numericValue = parseFloat(value);

            if (mode === 'deposit') {
                res = await bankApi.deposit({
                    value: numericValue,
                    document,
                    description,
                });
            } else if (mode === 'transfer') {
                res = await bankApi.transfer({
                    cpf_cnpj: cpfCnpj,
                    agency,
                    number_account: numberAccount,
                    value: numericValue,
                    document,
                    description,
                });
            } else if (mode === 'bill') {
                res = await bankApi.billPayment({
                    value: numericValue,
                    document,
                    description,
                });
            } else if (mode === 'recharge') {
                res = await bankApi.cellRecharge({
                    value: numericValue,
                    phone,
                    document,
                    description,
                });
            }

            if (res && res.error) {
                setFeedback({ type: 'error', text: res.error });
            } else {
                setFeedback({
                    type: 'success',
                    text: (res && (res.success || res.message)) || 'Operação realizada com sucesso!',
                });
                setValue('');
                setDescription('');
                if (onTransactionDone) onTransactionDone();
            }
        } catch (err) {
            setFeedback({
                type: 'error',
                text:
                    (err.response && err.response.data && err.response.data.error) ||
                    'Falha ao processar transação.',
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="bwm-stack">
            <div className="bwm-page-header">
                <div>
                    <h2>{meta.title}</h2>
                    <p>{meta.subtitle}</p>
                </div>
            </div>

            <div className="bwm-card bwm-card--narrow">
                {feedback && (
                    <div className={`bwm-alert bwm-alert--${feedback.type}`}>
                        {feedback.text}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="bwm-form">
                    {mode === 'transfer' && (
                        <>
                            <div className="bwm-field">
                                <label>CPF/CNPJ do Favorecido</label>
                                <input
                                    type="text"
                                    value={cpfCnpj}
                                    onChange={(e) => setCpfCnpj(e.target.value)}
                                    required
                                />
                            </div>
                            <div className="bwm-two-col">
                                <div className="bwm-field">
                                    <label>Agência</label>
                                    <input
                                        type="text"
                                        value={agency}
                                        onChange={(e) => setAgency(e.target.value)}
                                        required
                                    />
                                </div>
                                <div className="bwm-field">
                                    <label>Número da Conta</label>
                                    <input
                                        type="text"
                                        value={numberAccount}
                                        onChange={(e) => setNumberAccount(e.target.value)}
                                        required
                                    />
                                </div>
                            </div>
                        </>
                    )}

                    {mode === 'recharge' && (
                        <div className="bwm-field">
                            <label>Número do Celular (DDD + número)</label>
                            <input
                                type="text"
                                placeholder="11999999999"
                                value={phone}
                                onChange={(e) => setPhone(e.target.value)}
                                required
                            />
                        </div>
                    )}

                    <div className="bwm-two-col">
                        <div className="bwm-field">
                            <label>Valor (R$)</label>
                            <input
                                type="number"
                                step="0.01"
                                min="0.01"
                                placeholder="0.00"
                                value={value}
                                onChange={(e) => setValue(e.target.value)}
                                required
                            />
                        </div>
                        <div className="bwm-field">
                            <label>Documento / Comprovante</label>
                            <input
                                type="text"
                                placeholder="Ex: DOC-001"
                                value={document}
                                onChange={(e) => setDocument(e.target.value)}
                                required
                            />
                        </div>
                    </div>

                    <div className="bwm-field">
                        <label>Descrição</label>
                        <input
                            type="text"
                            placeholder="Descrição da operação"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        className="bwm-btn bwm-btn--primary"
                        disabled={loading}
                    >
                        {loading ? 'Processando...' : meta.button}
                    </button>
                </form>
            </div>
        </div>
    );
}
