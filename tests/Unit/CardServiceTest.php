<?php

namespace Tests\Unit;

use App\Modules\Account\Repositories\Contracts\AccountRepositoryInterface;
use App\Modules\Card\Repositories\Contracts\CardRepositoryInterface;
use App\Modules\Card\Services\CardService;
use Illuminate\Support\Facades\Auth;
use Mockery;
use Tests\TestCase;

class CardServiceTest extends TestCase
{
    protected function tearDown(): void
    {
        Mockery::close();
        parent::tearDown();
    }

    public function testNewCardReturnsErrorWhenCardAlreadyExists(): void
    {
        Auth::shouldReceive('user')->once()->andReturn((object) ['id' => 3]);

        $accRepo = Mockery::mock(AccountRepositoryInterface::class);
        $cardRepo = Mockery::mock(CardRepositoryInterface::class);

        $accRepo->shouldReceive('firstAccount')->once()->andReturn((object) ['id' => 9]);
        $cardRepo->shouldReceive('firstCard')->once()->andReturn((object) [
            'id' => 1,
            'number_card' => '12345693',
        ]);

        $service = new CardService($accRepo, $cardRepo);
        $response = $service->handler((object) []);

        $this->assertSame('Você já possui um cartão', $response->getData(true)['error']);
    }

    public function testNewCardCreatesCardSuccessfullyWithoutDatabase(): void
    {
        Auth::shouldReceive('user')->once()->andReturn((object) ['id' => 3]);

        $accRepo = Mockery::mock(AccountRepositoryInterface::class);
        $cardRepo = Mockery::mock(CardRepositoryInterface::class);

        $accRepo->shouldReceive('firstAccount')->once()->andReturn((object) ['id' => 9]);
        $cardRepo->shouldReceive('firstCard')->once()->andReturn(null);
        $cardRepo->shouldReceive('create')->once()->andReturn((object) [
            'id' => 15,
            'user_id' => 3,
            'account_id' => 9,
            'number_card' => '98765493',
        ]);

        $service = new CardService($accRepo, $cardRepo);
        $response = $service->handler((object) []);

        $data = $response->getData(true);
        $this->assertSame('Cartão cadastrado com sucesso', $data['success']);
        $this->assertSame('98765493', $data['card']['number_card']);
    }
}
