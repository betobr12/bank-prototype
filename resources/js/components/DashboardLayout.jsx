import React from 'react';
import PortBankLogo from './PortBankLogo';

const BASE_NAV_ITEMS = [
    { key: 'overview', label: 'Visão Geral' },
    { key: 'account', label: 'Minha Conta' },
    { key: 'deposit', label: 'Depósito' },
    { key: 'transfer', label: 'Transferência' },
    { key: 'bill', label: 'Pagamentos' },
    { key: 'recharge', label: 'Recarga de Celular' },
    { key: 'cards', label: 'Cartões' },
];

const ADMIN_NAV_ITEMS = [
    { key: 'admin', label: 'Gestão Global' },
    { key: 'users', label: 'Usuários' },
];

export default function DashboardLayout({
    user,
    accountId,
    activeTab,
    onSelectTab,
    onLogout,
    children,
}) {
    const isAdmin = Number(user && user.level_access_id) === 1;
    const navItems = isAdmin ? [...BASE_NAV_ITEMS, ...ADMIN_NAV_ITEMS] : BASE_NAV_ITEMS;

    return (
        <div className="bwm-shell">
            <header className="bwm-topbar">
                <div className="bwm-topbar__left">
                    <PortBankLogo light />
                    <span className="bwm-badge">
                        {isAdmin ? 'Gestor Global (Nível 1)' : 'Cliente'}
                    </span>
                </div>

                <div className="bwm-topbar__right">
                    <div className="bwm-user-pill">
                        <span className="bwm-user-pill__name">
                            {(user && user.name) || 'Cliente'}
                        </span>
                        <span className="bwm-user-pill__meta">
                            Conta #{accountId} {user && user.cpf ? `• CPF ${user.cpf}` : ''}
                        </span>
                    </div>
                    <button
                        type="button"
                        className="bwm-btn bwm-btn--ghost"
                        onClick={onLogout}
                    >
                        Sair
                    </button>
                </div>
            </header>

            <div className="bwm-workspace">
                <aside className="bwm-sidebar">
                    <div className="bwm-sidebar__section">Menu Principal</div>
                    <nav className="bwm-nav">
                        {navItems.map((item) => (
                            <button
                                key={item.key}
                                type="button"
                                className={`bwm-nav__item ${
                                    activeTab === item.key ? 'is-active' : ''
                                }`}
                                onClick={() => onSelectTab(item.key)}
                            >
                                {item.label}
                            </button>
                        ))}
                    </nav>
                </aside>

                <main className="bwm-main">{children}</main>
            </div>
        </div>
    );
}
