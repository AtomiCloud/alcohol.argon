import type { CreateConfigurationReq } from '@/clients/alcohol/zinc/api';
import { Err, Ok, type Result } from '@/lib/monads/result';
import type { Problem } from '@/lib/problem/core';

export interface CreateConfigurationApi {
  vConfigurationCreate2: (
    params: { version: string },
    data: CreateConfigurationReq,
  ) => Promise<Result<unknown, Problem>>;
}

// Creates the user's configuration. zinc answers 409 when one already exists, such as when
// another tab or device finished onboarding first; the existing configuration wins, so that
// counts as done. Any other problem, including a 500 from an older zinc, stays an error.
export async function createConfiguration(
  api: CreateConfigurationApi,
  payload: CreateConfigurationReq,
): Promise<Result<void, Problem>> {
  const result = await api.vConfigurationCreate2({ version: '1.0' }, payload);
  return result.match<Result<void, Problem>>({
    ok: () => Ok(undefined),
    err: problem => (problem.status === 409 ? Ok(undefined) : Err(problem)),
  });
}
