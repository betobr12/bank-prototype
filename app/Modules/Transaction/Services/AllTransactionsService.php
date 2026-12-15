<?php

namespace App\Modules\Transaction\Services;

use App\Transaction;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class AllTransactionsService
{
    /**
     * Return all account transactions, card transactions, and account balances
     * for level_access_id = 1 (Admin/Manager).
     *
     * @return JsonResponse
     */
    public function handler(): JsonResponse
    {
        $transactionModel = new Transaction();
        $transactions = $transactionModel->getTransactions();

        $cardTransactions = DB::table('card_transactions as ct')
            ->leftJoin('users as usr', 'usr.id', '=', 'ct.user_id')
            ->leftJoin('cards as crd', 'crd.id', '=', 'ct.card_id')
            ->whereNull('ct.deleted_at')
            ->selectRaw('
                ct.id,
                ct.account_id,
                ct.user_id,
                usr.name as user_name,
                ct.card_id,
                crd.number_card,
                ct.value,
                ct.balance,
                ct.store,
                ct.date,
                ct.created_at
            ')
            ->orderByDesc('ct.id')
            ->get();

        $balances = DB::table('accounts as acc')
            ->leftJoin('users as usr', 'usr.id', '=', 'acc.user_id')
            ->leftJoin('transactions as tx', function ($join) {
                $join->on('tx.account_id', '=', 'acc.id')
                    ->whereNull('tx.deleted_at');
            })
            ->whereNull('acc.deleted_at')
            ->groupBy('acc.id', 'acc.agency', 'acc.number_account', 'acc.digit', 'acc.cpf_cnpj', 'usr.name')
            ->selectRaw("
                acc.id as account_id,
                acc.agency,
                acc.number_account,
                acc.digit,
                acc.cpf_cnpj,
                usr.name as user_name,
                ROUND(COALESCE(SUM(COALESCE(tx.value, 0)), 0)::numeric, 2) as balance
            ")
            ->orderBy('acc.id')
            ->get();

        return response()->json([
            'transactions' => $transactions,
            'card_transactions' => $cardTransactions,
            'balances' => $balances,
        ]);
    }
}
