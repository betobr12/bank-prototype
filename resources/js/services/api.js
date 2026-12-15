import axios from 'axios';

const TOKEN_KEY = 'bwm_access_token';
const USER_KEY = 'bwm_user';
const ACCOUNT_ID_KEY = 'bwm_account_id';

const api = axios.create({
    baseURL: '/api',
    headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
    },
});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export const sessionStorageHelper = {
    getToken: () => localStorage.getItem(TOKEN_KEY),
    setSession: (token, user) => {
        localStorage.setItem(TOKEN_KEY, token);
        localStorage.setItem(USER_KEY, JSON.stringify(user));
    },
    getUser: () => {
        try {
            const raw = localStorage.getItem(USER_KEY);
            return raw ? JSON.parse(raw) : null;
        } catch {
            return null;
        }
    },
    getAccountId: () => localStorage.getItem(ACCOUNT_ID_KEY) || '1',
    setAccountId: (id) => localStorage.setItem(ACCOUNT_ID_KEY, String(id)),
    clear: () => {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
        localStorage.removeItem(ACCOUNT_ID_KEY);
    },
};

export const bankApi = {
    login: (payload) => api.post('/login', payload).then((r) => r.data),
    logout: () => api.post('/logout').then((r) => r.data),

    listUsers: (params = {}) => api.get('/users', { params }).then((r) => r.data),
    registerUser: (payload) => api.post('/users/register', payload).then((r) => r.data),

    createAccount: (payload) => api.post('/account', payload).then((r) => r.data),
    getMyAccount: () => api.get('/account/me').then((r) => r.data),
    getAccount: (id) => api.get(`/account/${id}`).then((r) => r.data),

    createCard: () => api.post('/card/new_card', {}).then((r) => r.data),
    createCardTransaction: (payload) =>
        api.post('/card/card_transaction', payload).then((r) => r.data),

    deposit: (payload) => api.post('/transaction/deposit', payload).then((r) => r.data),
    cellRecharge: (payload) => api.post('/transaction/cell_recharge', payload).then((r) => r.data),
    billPayment: (payload) => api.post('/transaction/bill_payment', payload).then((r) => r.data),
    transfer: (payload) => api.post('/transaction/transfer', payload).then((r) => r.data),
    cardPay: (payload) => api.post('/transaction/card_pay', payload).then((r) => r.data),
    getAllTransactions: () => api.get('/transaction/all').then((r) => r.data),
};

export default api;
