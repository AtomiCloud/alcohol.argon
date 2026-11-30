import { describe, expect, it } from 'bun:test';
import type { CreateConfigurationReq } from '@/clients/alcohol/zinc/api';
import { createConfiguration, type CreateConfigurationApi } from '@/lib/onboard/create-configuration';
import { Err, Ok, type Result } from '@/lib/monads/result';
import type { Problem } from '@/lib/problem/core';

const payload: CreateConfigurationReq = { timezone: 'Asia/Singapore', defaultCharityId: 'charity-1' };
const problem = (status: number) => ({ type: 'urn:test', title: `HTTP ${status}`, status }) as unknown as Problem;

function fakeApi(answer: Result<unknown, Problem>) {
  const calls: CreateConfigurationReq[] = [];
  const api: CreateConfigurationApi = {
    vConfigurationCreate2: async (_, data) => {
      calls.push(data);
      return answer;
    },
  };
  return { api, calls };
}

describe('createConfiguration', () => {
  it('creates the configuration once on a normal first onboarding', async () => {
    const { api, calls } = fakeApi(Ok({ id: 'cfg-1' }));

    expect(await (await createConfiguration(api, payload)).isOk()).toBe(true);
    expect(calls).toEqual([payload]);
  });

  it('treats 409 (another tab or device already onboarded) as done', async () => {
    const { api } = fakeApi(Err(problem(409)));

    expect(await (await createConfiguration(api, payload)).isOk()).toBe(true);
  });

  it.each([500, 400, 401])('keeps a %i as an error', async status => {
    const { api } = fakeApi(Err(problem(status)));

    expect(await (await createConfiguration(api, payload)).unwrapErr()).toEqual(problem(status));
  });
});
