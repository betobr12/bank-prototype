import React, { useCallback, useEffect, useState } from 'react';
import { bankApi, sessionStorageHelper } from './services/api';
import LoginView from './components/LoginView';
import RegisterUserView from './components/RegisterUserView';
import DashboardLayout from './components/DashboardLayout';
import OverviewPanel from './components/OverviewPanel';
import AccountPanel from './components/AccountPanel';
import TransactionsPanel from './components/TransactionsPanel';
import CardsPanel from './components/CardsPanel';
import UsersPanel from './components/UsersPanel';
import AdminPanel from './components/AdminPanel';

export default function App() {
    const [token, setToken] = useState(() => sessionStorageHelper.getToken());
    const [user, setUser] = useState(() => sessionStorageHelper.getUser());
    const [authScreen, setAuthScreen] = useState('login');
    const [activeTab, setActiveTab] = useState('overview');
    const [accountId, setAccountId] = useState(() => sessionStorageHelper.getAccountId());
    const [accountData, setAccountData] = useState(null);
    const [allMovimentations, setAllMovimentations] = useState(null);
    const [loadingAccount, setLoadingAccount] = useState(false);

    const isAdmin = Number(user && user.level_access_id) === 1;

    const fetchAccount = useCallback(
        async (idToFetch) => {
            if (!token) return;
            setLoadingAccount(true);
            try {
                if (isAdmin) {
                    const [accRes, allRes] = await Promise.all([
                        bankApi.getAccount(idToFetch || accountId),
                        bankApi.getAllTransactions(),
                    ]);
                    if (!accRes.error) {
                        setAccountData(accRes);
                        if (accRes.data_account && accRes.data_account.length > 0) {
                            const resolvedId = String(accRes.data_account[0].id);
                            sessionStorageHelper.setAccountId(resolvedId);
                            setAccountId(resolvedId);
                        }
                    }
                    if (allRes && !allRes.error) {
                        setAllMovimentations(allRes);
                    }
                } else {
                    const res = await bankApi.getMyAccount();
                    if (!res.error) {
                        setAccountData(res);
                        if (res.data_account && res.data_account.length > 0) {
                            const resolvedId = String(res.data_account[0].id);
                            sessionStorageHelper.setAccountId(resolvedId);
                            setAccountId(resolvedId);
                        }
                    }
                }
            } catch {
                // Keep UI responsive even if account ID doesn't exist yet
            } finally {
                setLoadingAccount(false);
            }
        },
        [token, accountId, isAdmin]
    );

    useEffect(() => {
        if (token) {
            fetchAccount(accountId);
        }
    }, [token, accountId, fetchAccount]);

    const handleLoginSuccess = (newToken, loggedUser) => {
        sessionStorageHelper.setSession(newToken, loggedUser);
        setToken(newToken);
        setUser(loggedUser);
        setActiveTab('overview');
    };

    const handleLogout = async () => {
        try {
            await bankApi.logout();
        } catch {
            // Ignore network error on logout and clear local session
        } finally {
            sessionStorageHelper.clear();
            setToken(null);
            setUser(null);
            setAccountData(null);
            setAuthScreen('login');
        }
    };

    const handleChangeAccountId = (newId) => {
        sessionStorageHelper.setAccountId(newId);
        setAccountId(String(newId));
    };

    if (!token) {
        if (authScreen === 'register') {
            return <RegisterUserView onBackToLogin={() => setAuthScreen('login')} />;
        }
        return (
            <LoginView
                onLoginSuccess={handleLoginSuccess}
                onGoRegister={() => setAuthScreen('register')}
            />
        );
    }

    return (
        <DashboardLayout
            user={user}
            accountId={accountId}
            activeTab={activeTab}
            onSelectTab={setActiveTab}
            onLogout={handleLogout}
        >
            {activeTab === 'overview' && (
                <OverviewPanel
                    isAdmin={isAdmin}
                    accountData={accountData}
                    allMovimentations={allMovimentations}
                    accountId={accountId}
                    loadingAccount={loadingAccount}
                    onRefresh={() => fetchAccount(accountId)}
                    onNavigate={setActiveTab}
                />
            )}

            {activeTab === 'account' && (
                <AccountPanel
                    user={user}
                    accountId={accountId}
                    onChangeAccountId={handleChangeAccountId}
                    accountData={accountData}
                    allAccounts={(allMovimentations && allMovimentations.balances) || []}
                    onRefresh={() => fetchAccount(accountId)}
                />
            )}

            {(activeTab === 'deposit' ||
                activeTab === 'transfer' ||
                activeTab === 'bill' ||
                activeTab === 'recharge') && (
                <TransactionsPanel
                    mode={activeTab}
                    onTransactionDone={() => fetchAccount(accountId)}
                />
            )}

            {activeTab === 'cards' && (
                <CardsPanel
                    accountData={accountData}
                    onRefresh={() => fetchAccount(accountId)}
                />
            )}

            {activeTab === 'admin' && Number(user && user.level_access_id) === 1 && (
                <AdminPanel />
            )}

            {activeTab === 'users' && Number(user && user.level_access_id) === 1 && (
                <UsersPanel />
            )}
        </DashboardLayout>
    );
}
