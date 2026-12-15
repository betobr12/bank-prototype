<?php

namespace Tests\Unit;

use App\Modules\Account\Repositories\Contracts\AccountRepositoryInterface;
use App\Modules\Transaction\Repositories\Contracts\TransactionRepositoryInterface;
use App\Modules\Transaction\Services\CreateTransactionService;
use App\Modules\Transaction\Services\DepositTransactionService;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Auth;
use Mockery;
use Tests\TestCase;

class DepositTransactionServiceTest extends TestCase
{
    protected function tearDown(): void
    {
        Mockery::close();
        parent::tearDown();
    }

    public function testDepositReturnsErrorWhenUserHasNoAccount(): void
    {
        Auth::shouldReceive('user')->once()->andReturn((object) ['id' => 10]);

        $txRepo = Mockery::mock(TransactionRepositoryInterface::class);
        $accRepo = Mockery::mock(AccountRepositoryInterface::class);
        $createTxService = Mockery::mock(CreateTransactionService::class);

        $accRepo->shouldReceive('firstAccount')->once()->andReturn(null);

        $service = new DepositTransactionService($txRepo, $accRepo, $createTxService);
        $response = $service->handler((object) [
            'value' => 150.0,
            'document' => 'DEP-001',
            'description' => 'Depósito teste',
        ]);

        $this->assertInstanceOf(JsonResponse::class, $response);
        $this->assertSame('Usuário não possui uma conta', $response->getData(true)['error']);
    }

    public function testDepositUpdatesBalanceWithoutDatabase(): void
    {
        Auth::shouldReceive('user')->once()->andReturn((object) ['id' => 10]);

        $txRepo = Mockery::mock(TransactionRepositoryInterface::class);
        $accRepo = Mockery::mock(AccountRepositoryInterface::class);
        $createTxService = Mockery::mock(CreateTransactionService::class);

        $accRepo->shouldReceive('firstAccount')->once()->andReturn((object) ['id' => 5]);
        $txRepo->shouldReceive('balance')->once()->andReturn((object) ['balance' => 100.0]);

        $expectedJson = response()->json(['success' => true, 'balance' => 250.0]);
        $createTxService->shouldReceive('handler')
            ->once()
            ->with(Mockery::on(function ($payload) {
                return $payload->account_id === 5
                    && $payload->user_id === 10
                    && $payload->type_transaction_id === 2
                    && $payload->value === 150.0
                    && $payload->balance === 250.0;
            }))
            ->andReturn($expectedJson);

        $service = new DepositTransactionService($txRepo, $accRepo, $createTxService);
        $response = $service->handler((object) [
            'value' => 150.0,
            'document' => 'DEP-001',
            'description' => 'Depósito teste',
        ]);

        $this->assertTrue($response->getData(true)['success']);
        $this->assertEquals(250.0, $response->getData(true)['balance']);
    }
}
