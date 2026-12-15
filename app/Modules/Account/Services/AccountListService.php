<?php

namespace App\Modules\Account\Services;

use App\Card;
use App\Account;
use App\Transaction;
use App\CardTransaction;
use Illuminate\Http\JsonResponse;
use App\Modules\Account\Services\Contracts\AccountListServiceInterface;
use App\Modules\Account\Repositories\Contracts\AccountRepositoryInterface;

class AccountListService implements AccountListServiceInterface
{
    private AccountRepositoryInterface $accountRepository;

    /**
     * @param AccountRepositoryInterface $userRepository
     */
    public function __construct(
        AccountRepositoryInterface $accountRepository
    ) {
        $this->accountRepository = $accountRepository;
    }

    /**
     * @param $data
     * @return mixed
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
            'user_id' => $user->id,
        ]);

        if (!$account || empty($account->id)) {
            return response()->json([
                'data_account' => [],
                'card' => null,
                'transactions' => [],
                'card_transactions' => [],
            ]);
        }

        return $this->list((int) $account->id);
    }

    /**
     * @param $data
     * @return mixed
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

        $account = new Account();
        $account->account_id = $id;

        $transactions = new Transaction();
        $transactions->account_id = $id;

        $card_transactions = new CardTransaction();
        $card_transactions->account_id = $id;

        $card = new Card();
        $card->account_id = $id;

        $accountFilter = $isAdmin
            ? (object) ['id' => $id]
            : (object) ['id' => $id, 'user_id' => $user->id];

        return response()->json([
            "data_account" => $this->accountRepository->get($accountFilter),
            "card" => $card->getCard(),
            "transactions" => $transactions->getTransactions(),
            "card_transactions" => $card_transactions->getCardTransactions()]
        );

    }
}
