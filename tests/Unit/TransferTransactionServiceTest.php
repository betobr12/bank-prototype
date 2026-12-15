<?php

namespace Tests\Unit;

use App\Modules\Account\Repositories\Contracts\AccountRepositoryInterface;
use App\Modules\Transaction\Repositories\Contracts\TransactionRepositoryInterface;
use App\Modules\Transaction\Services\CreateTransactionService;
use App\Modules\Transaction\Services\TransferTransactionService;
use Illuminate\Support\Facades\Auth;
use Mockery;
use Tests\TestCase;

class TransferTransactionServiceTest extends TestCase
{
    protected function tearDown(): void
    {
        Mockery::close();
        parent::tearDown();
    }

    public function testTransferFailsWhenBalanceIsInsufficient(): void
    {
        Auth::shouldReceive('user')->once()->andReturn((object) ['id' => 1]);

        $txRepo = Mockery::mock(TransactionRepositoryInterface::class);
        $accRepo = Mockery::mock(AccountRepositoryInterface::class);
        $createTxService = Mockery::mock(CreateTransactionService::class);

        $accRepo->shouldReceive('firstAccount')
            ->twice()
            ->andReturn(
                (object) ['id' => 1, 'user_id' => 1, 'cpf_cnpj' => '80715999052'],
                (object) ['id' => 2, 'user_id' => 2, 'cpf_cnpj' => '64183213088']
            );
        $accRepo->shouldReceive('setUserId')->once()->with(null);
        $txRepo->shouldReceive('balance')->once()->andReturn((object) ['balance' => 50.0]);

        $service = new TransferTransactionService($txRepo, $accRepo, $createTxService);
        $response = $service->handler((object) [
            'cpf_cnpj' => '64183213088',
            'agency' => '1',
            'number_account' => '12345',
            'value' => 200.0,
            'document' => 'TRF-001',
            'description' => 'TED',
        ]);

        $this->assertSame(
            'Saldo insuficiente, efetue um depósito',
            $response->getData(true)['error']
        );
    }

    public function testTransferFailsWhenSendingToOwnCpf(): void
    {
        Auth::shouldReceive('user')->once()->andReturn((object) ['id' => 1]);

        $txRepo = Mockery::mock(TransactionRepositoryInterface::class);
        $accRepo = Mockery::mock(AccountRepositoryInterface::class);
        $createTxService = Mockery::mock(CreateTransactionService::class);

        $accRepo->shouldReceive('firstAccount')
            ->twice()
            ->andReturn(
                (object) ['id' => 1, 'user_id' => 1, 'cpf_cnpj' => '80715999052'],
                (object) ['id' => 1, 'user_id' => 1, 'cpf_cnpj' => '80715999052']
            );
        $accRepo->shouldReceive('setUserId')->once()->with(null);
        $txRepo->shouldReceive('balance')->once()->andReturn((object) ['balance' => 500.0]);

        $service = new TransferTransactionService($txRepo, $accRepo, $createTxService);
        $response = $service->handler((object) [
            'cpf_cnpj' => '80715999052',
            'agency' => '1',
            'number_account' => '12345',
            'value' => 100.0,
            'document' => 'TRF-002',
            'description' => 'Auto-transferência',
        ]);

        $this->assertSame(
            'Você não pode transferir dinheiro para o seu CPF/CNPJ',
            $response->getData(true)['error']
        );
    }
}
