import { z } from 'zod';

// The one file with pair-specific settings is langpair.json (CLAUDE.md
// "Language pair rules"). This schema checks it, so a new pair cannot ship
// with a mismatched pair ID, TTS locale or package name.

const LangCode = z.string().regex(/^[a-z]{2,3}$/, 'must be an ISO 639 code like "es"');
// Android application ID: dot-separated segments that start with a letter.
const PackageName = z.string().regex(/^[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*)+$/, 'must look like com.example.app');

export const LangPairSchema = z
  .strictObject({
    sourceLang: LangCode, // interface and explanations
    targetLang: LangCode, // language taught
    pairId: z.string(), // "<source>-<target>", also the content folder and ID prefix
    packageName: PackageName,
    ttsLocale: z.string().regex(/^[a-z]{2,3}-[A-Z]{2}$/, 'must be a BCP 47 locale like "en-US"'),
    appName: z.string().min(1).max(30),
    slug: z.string().regex(/^[a-z0-9-]+$/),
    dbName: z.string().regex(/^[a-z0-9-]+\.db$/),
    signingPropPrefix: z.string().regex(/^[A-Z][A-Z0-9_]*$/, 'must be upper case, e.g. FREELINGO_ES_EN_UPLOAD'),
    brandColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
    privacyPolicyUrl: z.url({ protocol: /^https$/ }),
    uiDirection: z.enum(['ltr', 'rtl']),
    storeLocales: z.array(z.string().min(2)).min(1),
  })
  .superRefine((pair, ctx) => {
    if (pair.sourceLang === pair.targetLang) {
      ctx.addIssue({ code: 'custom', path: ['targetLang'], message: 'source and target languages must differ' });
    }
    if (pair.pairId !== `${pair.sourceLang}-${pair.targetLang}`) {
      ctx.addIssue({ code: 'custom', path: ['pairId'], message: `must be "${pair.sourceLang}-${pair.targetLang}"` });
    }
    if (!pair.ttsLocale.startsWith(`${pair.targetLang}-`)) {
      ctx.addIssue({ code: 'custom', path: ['ttsLocale'], message: `must be a ${pair.targetLang} locale` });
    }
  });

export type LangPair = z.infer<typeof LangPairSchema>;

export function parseLangPair(raw: unknown): LangPair {
  const result = LangPairSchema.safeParse(raw);
  if (!result.success) {
    const problems = result.error.issues.map((i) => `${i.path.join('.') || '(root)'}: ${i.message}`);
    throw new Error(`Invalid langpair.json – ${problems.join('; ')}`);
  }
  return result.data;
}
