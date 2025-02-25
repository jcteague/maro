import { z } from 'zod';
const cspDirectiveSchema = z.union([z.array(z.string()), z.null()]);

export const contentSecurityPolicySchema = z.object({
	useDefaults: z.boolean().optional(),
	directives: z.record(z.string(), cspDirectiveSchema).optional(),
	reportOnly: z.boolean().optional(),
});
const corsOptionsSchema = z.object({
	origin: z
		.union([z.string(), z.array(z.string()), z.boolean(), z.function().returns(z.boolean())])
		.optional(),
	methods: z.union([z.string(), z.array(z.string())]).optional(),
	allowedHeaders: z.union([z.string(), z.array(z.string())]).optional(),
	exposedHeaders: z.union([z.string(), z.array(z.string())]).optional(),
	credentials: z.boolean().optional(),
	maxAge: z.number().optional(),
	preflightContinue: z.boolean().optional(),
	optionsSuccessStatus: z.number().optional(),
});

export const serviceSettingsSchema = z.object({
	contentSecurityPolicy: contentSecurityPolicySchema.optional(),
	dnsPrefetchControl: z.boolean().optional(),
	expectCt: z
		.object({
			maxAge: z.number().optional(),
			enforce: z.boolean().optional(),
			reportUri: z.string().optional(),
		})
		.optional(),
	frameguard: z
		.object({
			action: z.enum(['deny', 'sameorigin']).optional(),
		})
		.optional(),
	hidePoweredBy: z.boolean().optional(),
	hsts: z
		.object({
			maxAge: z.number().optional(),
			includeSubDomains: z.boolean().optional(),
			preload: z.boolean().optional(),
		})
		.optional(),
	ieNoOpen: z.boolean().optional(),
	noSniff: z.boolean().optional(),
	permittedCrossDomainPolicies: z
		.object({
			permittedPolicies: z.enum(['none', 'master-only', 'by-content-type', 'all']).optional(),
		})
		.optional(),
	referrerPolicy: z
		.object({
			policy: z.array(z.string()).optional(),
		})
		.optional(),
	xssFilter: z.boolean().optional(),
	crossOriginEmbedderPolicy: z
		.object({
			policy: z.enum(['require-corp', 'credentialless', 'unsafe-none']).optional(),
		})
		.optional(),
	crossOriginOpenerPolicy: z
		.object({
			policy: z.enum(['same-origin', 'same-origin-allow-popups', 'unsafe-none']).optional(),
		})
		.optional(),
	crossOriginResourcePolicy: z
		.object({
			policy: z.enum(['same-origin', 'same-site', 'cross-origin']).optional(),
		})
		.optional(),
	originAgentCluster: z.boolean().optional(),
	cors: corsOptionsSchema.optional(),
});
