<?php

namespace Tests\Unit;

use App\Modules\Account\Repositories\Contracts\AccountRepositoryInterface;
use App\Modules\CardTransaction\Repositories\Contracts\CardTransactionRepositoryInterface;
use App\Modules\Transaction\Repositories\Contracts\TransactionRepositoryInterface;
use App\Modules\Transaction\Services\AllTransactionsService;
use Illuminate\Http\JsonResponse;
use Mockery;
use Tests\TestCase;

class AllTransactionsServiceTest extends TestCase
{
    protected function tearDown(): void
    {
        Mockery::close();
        parent::tearDown();
    }

    public function testHandlerFetchesTransactionsCardTransactionsAndBalancesViaRepositories(): void
    {
        $txRepo = Mockery::mock(TransactionRepositoryInterface::class);
        $cardTxRepo = Mockery::mock(CardTransactionRepositoryInterface::class);
        $accRepo = Mockery::mock(AccountRepositoryInterface::class);

        $txRepo->shouldReceive('getTransactions')
            ->once()
            ->andReturn([['id' => 1, 'value' => 100]]);
        $cardTxRepo->shouldReceive('getCardTransactions')
            ->once()
            ->andReturn([['id' => 2, 'value' => -50]]);
        $accRepo->shouldReceive('getBalances')
            ->once()
            ->andReturn([['account_id' => 1, 'balance' => 100]]);

        $service = new AllTransactionsService($txRepo, $cardTxRepo, $accRepo);
        $response = $service->handler();

        $this->assertInstanceOf(JsonResponse::class, $response);
        $data = $response->getData(true);
        $this->assertCount(1, $data['transactions']);
        $this->assertCount(1, $data['card_transactions']);
        $this->assertCount(1, $data['balances']);
    }
}
