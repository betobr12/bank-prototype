<?php

namespace App\Modules\Account\Repositories\Contracts;

use App\Repository\Eloquent\BaseRepository\Contracts\BaseRepositoryInterface;

interface AccountRepositoryInterface extends BaseRepositoryInterface
{
    /**
     * @param object $data
     */
    public function getAccount(object $data);
    /**
     * @param object $data
     */
    public function firstAccount(object $data);
    /**
     * @param object $data
     */
    public function get(object $data);

    /**
     * Return all active accounts with their consolidated balances.
     *
     * @return mixed
     */
    public function getBalances();

    /**
     * @param $userId
     */
    public function setUserId($userId);

}
