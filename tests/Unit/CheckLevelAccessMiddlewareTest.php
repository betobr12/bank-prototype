<?php

namespace Tests\Unit;

use App\Http\Middleware\CheckLevelAccess;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Tests\TestCase;

class CheckLevelAccessMiddlewareTest extends TestCase
{
    public function testUnauthenticatedUserReceives401(): void
    {
        Auth::shouldReceive('user')->once()->andReturn(null);

        $middleware = new CheckLevelAccess();
        $request = Request::create('/api/users', 'GET');

        $response = $middleware->handle($request, function () {
            return response()->json(['ok' => true]);
        }, '1');

        $this->assertSame(401, $response->getStatusCode());
    }

    public function testRegularUserIsBlockedFromAdminRouteWith403(): void
    {
        Auth::shouldReceive('user')->once()->andReturn((object) [
            'id' => 2,
            'level_access_id' => 2,
        ]);

        $middleware = new CheckLevelAccess();
        $request = Request::create('/api/users', 'GET');

        $response = $middleware->handle($request, function () {
            return response()->json(['ok' => true]);
        }, '1');

        $this->assertSame(403, $response->getStatusCode());
    }

    public function testAdminUserWithLevelAccess1IsAllowed(): void
    {
        Auth::shouldReceive('user')->once()->andReturn((object) [
            'id' => 1,
            'level_access_id' => 1,
        ]);

        $middleware = new CheckLevelAccess();
        $request = Request::create('/api/users', 'GET');

        $response = $middleware->handle($request, function () {
            return response()->json(['ok' => true], 200);
        }, '1');

        $this->assertSame(200, $response->getStatusCode());
        $this->assertTrue($response->getData(true)['ok']);
    }
}
