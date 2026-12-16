<?php

namespace App\Modules\Transaction\Services;

use Illuminate\Http\JsonResponse;
use App\Modules\Account\Repositories\Contracts\AccountRepositoryInterface;
use App\Modules\Transaction\Repositories\Contracts\TransactionRepositoryInterface;
use App\Modules\CardTransaction\Repositories\Contracts\CardTransactionRepositoryInterface;

class AllTransactionsService
{
    /**
     * @var mixed
     */
    private $transactionRepository;
    /**
     * @var mixed
     */
    private $cardTransactionRepository;
    /**
     * @var mixed
     */
    private $accountRepository;

    /**
     * @param TransactionRepositoryInterface $transactionRepository
     * @param CardTransactionRepositoryInterface $cardTransactionRepository
     * @param AccountRepositoryInterface $accountRepository
     */
    public function __construct(
        TransactionRepositoryInterface $transactionRepository,
        CardTransactionRepositoryInterface $cardTransactionRepository,
        AccountRepositoryInterface $accountRepository
    ) {
        $this->transactionRepository = $transactionRepository;
        $this->cardTransactionRepository = $cardTransactionRepository;
        $this->accountRepository = $accountRepository;
    }

    /**
     * Return all account transactions, card transactions, and account balances
     * for level_access_id = 1 (Admin/Manager).
     *
     * @return JsonResponse
     */
    public function handler(): JsonResponse
    {
        $transactions = $this->transactionRepository->getTransactions((object) []);
        $cardTransactions = $this->cardTransactionRepository->getCardTransactions((object) []);
        $balances = $this->accountRepository->getBalances();

        return response()->json([
            'transactions' => $transactions,
            'card_transactions' => $cardTransactions,
            'balances' => $balances
        ]);
    }
}
