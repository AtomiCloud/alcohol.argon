import type { ServerSideHandler, WithApiHandler, WithServerSideHandler } from '@/lib/module/next';
import { withApiLandscape, withServerSideLandscape } from '@/lib/landscape/next';
import {
  withApiConfig,
  withApiProblem,
  withApiSwagger,
  withServerSideConfig,
  withServerSideProblem,
  withServerSideSwagger,
} from '@/adapters/external/next';
import { withApiProblemReporter, withServerSideProblemReporter } from '@/adapters/problem-reporter/next';
import type { ProblemReporter } from '@/lib/problem/core';
import type { ProblemReporterFactory } from '@/lib/problem/core/transformer';
import type { AdaptedInput } from '@/adapters/external/core';
import { withApiAuth, withServerSideAuth } from '@/lib/auth/next';
import type LogtoClient from '@logto/next';
import { LogtoRequestError } from '@logto/next';
import type { GetServerSidePropsResult } from 'next';
import { AuthChecker } from '@/lib/auth/core/checker';
import type { IAuthStateRetriever } from '@/lib/auth/core/types';
import { ServerAuthStateRetriever } from '@/lib/auth/core/server/retriever';
import { OnboardChecker } from '@/lib/onboard/checker';
import { Res } from '@/lib/monads/result';
import { projectPublicConfig } from '@/config/public';
import { getServerEnvironment } from '@/config/server/runtime';
import { stakesOn } from '@/lib/features';

// biome-ignore lint/suspicious/noExplicitAny: Generic ApiOut must allow any type for extension
type ApiOutput<T extends WithApiHandler<any, any>> = Parameters<Parameters<T>[1]>[2];

type AtomiOutput = {
  landscape: string;
  config: ApiOutput<typeof withApiConfig>;
  problemRegistry: ApiOutput<typeof withApiProblem>['registry'];
  problemTransformer: ApiOutput<typeof withApiProblem>['transformer'];
  apiTree: ApiOutput<typeof withApiSwagger>;
  problemReporter: ProblemReporter;
  problemReporterFactory: ProblemReporterFactory;
  auth: {
    client: LogtoClient;
    checker: AuthChecker;
    retriever: IAuthStateRetriever;
  };
  /** Whether zinc has money stakes on (cached for a minute). Every page also gets it as _stakesOn. */
  stakesOn: () => Promise<boolean>;
};

const withApiAtomi: WithApiHandler<AdaptedInput, AtomiOutput> = (
  { importedConfigurations, landscapeSource, defaultInstance, clientTree, configSchemas, problemDefinitions },
  handler,
) => {
  return withApiLandscape({ source: landscapeSource }, (req, res, landscape) => {
    return withApiConfig(
      {
        landscape,
        importedConfigurations,
        schemas: configSchemas,
        runtimeEnvironment: getServerEnvironment(),
      },
      (req, res, config) => {
        return withApiAuth(
          {
            endpoint: config.server.auth.logto.app.endpoint,
            landscape,
            appId: config.server.auth.logto.app.id,
            appSecret: config.server.auth.logto.app.secret,
            baseUrl: config.server.auth.logto.url,
            cookieSecret: config.server.auth.logto.cookie.secret,
            resourceTree: config.server.auth.logto.resources,
            scopes: config.server.auth.logto.scopes,
          },
          (req, res, { client }) => {
            // Extract handler logic to avoid duplication in retry
            const executeHandler = async (req: Parameters<typeof handler>[0], res: Parameters<typeof handler>[1]) => {
              const checker = new AuthChecker();
              const retriever = new ServerAuthStateRetriever(
                client,
                checker,
                config.server.auth.logto.resources,
                req,
                res,
              );
              return withApiProblemReporter({ faro: false }, (req, res, problemReporter) => {
                return withApiProblem(
                  {
                    errorReporter: problemReporter.reporter,
                    config: config.common.errorPortal,
                    problemDefinitions,
                  },
                  (req, res, problem) => {
                    return withApiSwagger(
                      {
                        defaultInstance,
                        problemTransformer: problem.transformer,
                        clientTree: clientTree(config.common, retriever),
                      },
                      (req, res, apiTree) => {
                        return handler(req, res, {
                          landscape,
                          config,
                          problemRegistry: problem.registry,
                          problemTransformer: problem.transformer,
                          apiTree,
                          problemReporter: problemReporter.reporter,
                          problemReporterFactory: problemReporter.factory,
                          auth: {
                            client,
                            checker,
                            retriever,
                          },
                          stakesOn: () => stakesOn(config.common.clients.alcohol.zinc.url),
                        });
                      },
                    )(req, res);
                  },
                )(req, res);
              })(req, res);
            };

            return client.withLogtoApiRoute(
              executeHandler,
              { fetchUserInfo: true },
              async (errorReq, errorRes, error) => {
                // Handle invalid_grant errors - likely a race condition where another request
                // already consumed the refresh token. Return 401 to trigger client-side sign-out.
                if (error instanceof LogtoRequestError) {
                  // Check if error message or error object contains invalid_grant
                  const errorStr = String(error);
                  const errorObj = error as unknown as {
                    code?: string;
                    error?: string;
                    data?: { code?: string; error?: string };
                  };
                  const isInvalidGrant =
                    errorStr.includes('invalid_grant') ||
                    errorObj?.code === 'oidc.invalid_grant' ||
                    errorObj?.error === 'invalid_grant' ||
                    errorObj?.data?.code === 'oidc.invalid_grant' ||
                    errorObj?.data?.error === 'invalid_grant';

                  if (isInvalidGrant) {
                    console.warn('Module Auth: invalid_grant error, clearing session and returning 401');
                    // Clear Logto cookies to prevent infinite loop
                    for (const cookieName of Object.keys(errorReq.cookies || {})) {
                      if (cookieName.startsWith('logto_')) {
                        errorRes.setHeader(
                          'Set-Cookie',
                          `${cookieName}=; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT; HttpOnly; SameSite=Lax`,
                        );
                      }
                    }

                    // Return 401 Unauthorized to tell client to sign out and re-authenticate
                    errorRes.status(401).json({
                      error: 'unauthorized',
                      message: 'Session expired, please sign in again',
                      signOutUrl: '/api/logto/sign-out',
                    });
                    return;
                  }
                }
                // Log other errors and return 500
                console.error('Module Auth error in API route:', error);
                errorRes.status(500).json({ error: 'Authentication error' });
              },
              // biome-ignore lint/suspicious/noConfusingVoidType: force library compatibility
            )(req, res) as void;
          },
        )(req, res);
      },
    )(req, res);
  });
};

const withApiLogtoOnly: WithApiHandler<AdaptedInput, { client: LogtoClient; baseUrl: string }> = (
  { importedConfigurations, landscapeSource, defaultInstance, clientTree, configSchemas, problemDefinitions },
  handler,
) => {
  return withApiLandscape({ source: landscapeSource }, (req, res, landscape) => {
    return withApiConfig(
      {
        landscape,
        importedConfigurations,
        schemas: configSchemas,
        runtimeEnvironment: getServerEnvironment(),
      },
      (req, res, config) => {
        return withApiAuth(
          {
            endpoint: config.server.auth.logto.app.endpoint,
            landscape,
            appId: config.server.auth.logto.app.id,
            appSecret: config.server.auth.logto.app.secret,
            baseUrl: config.server.auth.logto.url,
            cookieSecret: config.server.auth.logto.cookie.secret,
            resourceTree: config.server.auth.logto.resources,
            scopes: config.server.auth.logto.scopes,
          },
          (req, res, { client }) => {
            // Expose the trusted, configured app base URL so the sign-in route can build the
            // OAuth redirect/return URIs from it instead of from spoofable request headers.
            return handler(req, res, { client, baseUrl: config.server.auth.logto.url });
          },
        )(req, res);
      },
    )(req, res);
  });
};

const withServerSideAtomi: WithServerSideHandler<AdaptedInput & { guard?: 'public' | 'private' }, AtomiOutput> = (
  {
    importedConfigurations,
    landscapeSource,
    defaultInstance,
    clientTree,
    configSchemas,
    problemDefinitions,
    guard = 'public',
  },
  handler,
) => {
  return withServerSideLandscape({ source: landscapeSource }, (context, landscape) => {
    return withServerSideConfig(
      { importedConfigurations, landscape, schemas: configSchemas, runtimeEnvironment: getServerEnvironment() },
      (context, config) => {
        return withServerSideAuth(
          {
            endpoint: config.server.auth.logto.app.endpoint,
            landscape,
            appId: config.server.auth.logto.app.id,
            appSecret: config.server.auth.logto.app.secret,
            baseUrl: config.server.auth.logto.url,
            cookieSecret: config.server.auth.logto.cookie.secret,
            resourceTree: config.server.auth.logto.resources,
            scopes: config.server.auth.logto.scopes,
          },
          (context, { client }) => {
            return withServerSideProblemReporter({ faro: false }, (context, problemReporter) => {
              return withServerSideProblem(
                {
                  config: config.common.errorPortal,
                  errorReporter: problemReporter.reporter,
                  problemDefinitions,
                },
                async (context, problem) => {
                  const checker = new AuthChecker();
                  const retriever = new ServerAuthStateRetriever(
                    client,
                    checker,
                    config.server.auth.logto.resources,
                    context.req,
                    context.res,
                  );

                  return withServerSideSwagger(
                    {
                      defaultInstance,
                      problemTransformer: problem.transformer,
                      clientTree: clientTree(config.common, retriever),
                    },
                    async (context, apiTree) => {
                      const handled = await handler(context, {
                        landscape,
                        config,
                        problemRegistry: problem.registry,
                        problemTransformer: problem.transformer,
                        apiTree,
                        problemReporter: problemReporter.reporter,
                        problemReporterFactory: problemReporter.factory,
                        auth: {
                          client,
                          checker,
                          retriever,
                        },
                        stakesOn: () => stakesOn(config.common.clients.alcohol.zinc.url),
                      });

                      const result =
                        'props' in handled
                          ? {
                              ...handled,
                              props: {
                                ...((await handled.props) as Record<string, unknown>),
                                _publicConfig: projectPublicConfig(config.common, config.client),
                                _stakesOn: await stakesOn(config.common.clients.alcohol.zinc.url),
                              },
                            }
                          : handled;

                      const onboarder = new OnboardChecker(retriever, problem.registry, checker, {
                        'alcohol-zinc': {
                          creator: (idToken, accessToken) => {
                            return Res.fromAsync(
                              apiTree.alcohol.zinc.api.vUserCreate(
                                { version: '1.0' },
                                {
                                  accessToken,
                                  idToken,
                                },
                              ),
                            );
                          },
                        },
                      });

                      return onboarder.onboard(guard).match({
                        ok: onboardSuccess => {
                          return onboardSuccess.match({
                            ok: () => result,
                            err: errorMessage => {
                              if (guard === 'public') return result;
                              // If setup_config, redirect directly to onboarding page
                              if (errorMessage === 'setup_config') {
                                // If we're already on the onboarding page, don't redirect to avoid flickering
                                const rawPathname = (context.resolvedUrl || context.req.url || '/').split('?')[0];
                                // Normalize pathname: remove trailing slash except for root
                                const pathname = rawPathname === '/' ? rawPathname : rawPathname.replace(/\/$/, '');
                                if (pathname === '/onboarding') {
                                  return result;
                                }

                                // Redirect to onboarding (let onboarding page handle params)
                                return {
                                  redirect: {
                                    permanent: false,
                                    destination: '/onboarding',
                                  },
                                  // biome-ignore lint/suspicious/noExplicitAny: this is a complex type
                                } as any;
                              }
                              const originalPath = encodeURIComponent(context.resolvedUrl || context.req.url || '/');
                              return {
                                redirect: {
                                  permanent: false,
                                  destination: `/finish?message=${errorMessage}&returnTo=${originalPath}`,
                                },
                                // biome-ignore lint/suspicious/noExplicitAny: this is a complex type
                              } as any;
                            },
                          });
                        },
                        err: onboardError => {
                          const hasProps =
                            'props' in result && typeof result.props === 'object' && result.props !== null;

                          if (hasProps) {
                            return {
                              ...result,
                              props: {
                                ...(result.props as Record<string, unknown>),
                                error: onboardError,
                              },
                            };
                          }

                          return {
                            ...result,
                            props: {
                              error: onboardError,
                            },
                          };
                        },
                      });
                    },
                  )(context);
                },
              )(context);
            })(context);
          },
        )(context);
      },
    )(context);
  });
};

// biome-ignore lint/complexity/noBannedTypes: this is a no-op to get initial auth tokens
const serverSideNoOp = async (): Promise<GetServerSidePropsResult<{}>> => ({ props: {} });

export { withApiAtomi, withServerSideAtomi, withApiLogtoOnly, serverSideNoOp };
