<?php

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class UserLevelAccessSeeder extends Seeder
{
    /**
     * Update user ID 1 to level_access_id = 1 (Admin/Manager).
     *
     * @return void
     */
    public function run()
    {
        DB::table('users')
            ->where('id', 1)
            ->update([
                'level_access_id' => 1,
                'updated_at' => \Carbon\Carbon::now(),
            ]);
    }
}
