<?php

namespace App\Modules\Account\Services;

use Illuminate\Http\JsonResponse;
use App\Modules\Card\Repositories\Contracts\CardRepositoryInterface;
use App\Modules\Account\Services\Contracts\AccountListServiceInterface;
use App\Modules\Account\Repositories\Contracts\AccountRepositoryInterface;
use App\Modules\Transaction\Repositories\Contracts\TransactionRepositoryInterface;
use App\Modules\CardTransaction\Repositories\Contracts\CardTransactionRepositoryInterface;

class AccountListService implements AccountListServiceInterface
{
    /**
     * @var mixed
     */
    private $accountRepository;
    /**
     * @var mixed
     */
    private $cardRepository;
    /**
     * @var mixed
     */
    private $transactionRepository;
    /**
     * @var mixed
     */
    private $cardTransactionRepository;

    /**
     * @param AccountRepositoryInterface $accountRepository
     * @param CardRepositoryInterface $cardRepository
     * @param TransactionRepositoryInterface $transactionRepository
     * @param CardTransactionRepositoryInterface $cardTransactionRepository
     */
    public function __construct(
        AccountRepositoryInterface $accountRepository,
        CardRepositoryInterface $cardRepository,
        TransactionRepositoryInterface $transactionRepository,
        CardTransactionRepositoryInterface $cardTransactionRepository
    ) {
        $this->accountRepository = $accountRepository;
        $this->cardRepository = $cardRepository;
        $this->transactionRepository = $transactionRepository;
        $this->cardTransactionRepository = $cardTransactionRepository;
    }

    /**
     * @param $id
     * @return JsonResponse
     */
    public function handler($id): JsonResponse
    {
        return $this->list($id);
    }

    /**
     * Get the authenticated user's own complete account data.
     */
    public function myAccount(): JsonResponse
    {
        $user = auth()->user();
        $account = $this->accountRepository->firstAccount((object) [
            'user_id' => $user->id
        ]);

        if (!$account || empty($account->id)) {
            return response()->json([
                'data_account' => [],
                'card' => null,
                'transactions' => [],
                'card_transactions' => []
            ]);
        }

        return $this->list((int) $account->id);
    }

    /**
     * @param int $id
     * @return JsonResponse
     */
    public function list(int $id): JsonResponse
    {
        $user = auth()->user();
        $isAdmin = (int) ($user->level_access_id ?? 2) === 1;

        if (!$isAdmin) {
            $ownedAccounts = $this->accountRepository->get((object) [
                'id' => $id,
                'user_id' => $user->id
            ]);
            if (empty($ownedAccounts) || count($ownedAccounts) === 0) {
                return response()->json(['error' => 'ID informado não pertence a sua conta'], 403);
            }
        }

        $accountFilter = $isAdmin
            ? (object) ['id' => $id]
            : (object) ['id' => $id, 'user_id' => $user->id];

        $byAccountFilter = (object) ['account_id' => $id];

        return response()->json([
            "data_account" => $this->accountRepository->get($accountFilter),
            "card" => $this->cardRepository->getCard($byAccountFilter),
            "transactions" => $this->transactionRepository->getTransactions($byAccountFilter),
            "card_transactions" => $this->cardTransactionRepository->getCardTransactions($byAccountFilter)
        ]);
    }
}
