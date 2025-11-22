import { sqliteTable, text, integer, real, index, unique } from 'drizzle-orm/sqlite-core';
import { sql } from 'drizzle-orm';

// Packages table
export const packages = sqliteTable('packages', {
    id: integer('id').primaryKey({ autoIncrement: true }),
    name: text('name').notNull().unique(),
    description: text('description'),
    currentVersion: text('current_version'),
    homepage: text('homepage'),
    repositoryUrl: text('repository_url'),
    npmUrl: text('npm_url'),
    createdAt: text('created_at').default(sql`CURRENT_TIMESTAMP`),
    updatedAt: text('updated_at').default(sql`CURRENT_TIMESTAMP`),
    lastFetchedAt: text('last_fetched_at'),
});

// Package Metrics table
export const packageMetrics = sqliteTable('package_metrics', {
    id: integer('id').primaryKey({ autoIncrement: true }),
    packageId: integer('package_id').notNull().references(() => packages.id, { onDelete: 'cascade' }),

    // Popularity
    weeklyDownloads: integer('weekly_downloads'),
    monthlyDownloads: integer('monthly_downloads'),
    stars: integer('stars'),
    forks: integer('forks'),
    watchers: integer('watchers'),

    // Maintenance
    lastPublishDate: text('last_publish_date'),
    openIssues: integer('open_issues'),
    closedIssues: integer('closed_issues'),
    contributorsCount: integer('contributors_count'),
    commitFrequency: real('commit_frequency'),

    // Quality
    npmsScoreQuality: real('npms_score_quality'),
    npmsScoreMaintenance: real('npms_score_maintenance'),
    npmsScorePopularity: real('npms_score_popularity'),
    npmsScoreFinal: real('npms_score_final'),

    // Size & Dependencies
    bundleSizeMin: integer('bundle_size_min'),
    bundleSizeGzip: integer('bundle_size_gzip'),
    dependenciesCount: integer('dependencies_count'),
    devDependenciesCount: integer('dev_dependencies_count'),
    peerDependenciesCount: integer('peer_dependencies_count'),

    // Security
    vulnerabilitiesCount: integer('vulnerabilities_count'),
    vulnerabilitiesSeverity: text('vulnerabilities_severity'), // JSON
    license: text('license'),

    // Metadata
    snapshotDate: text('snapshot_date').default(sql`CURRENT_TIMESTAMP`),
}, (table) => ({
    dateIdx: index('idx_package_metrics_date').on(table.packageId, table.snapshotDate),
}));

// Saved Comparisons table
export const savedComparisons = sqliteTable('saved_comparisons', {
    id: text('id').primaryKey(), // UUID
    userId: text('user_id'),
    title: text('title'),
    packageNames: text('package_names').notNull(), // JSON array
    filters: text('filters'), // JSON
    createdAt: text('created_at').default(sql`CURRENT_TIMESTAMP`),
    updatedAt: text('updated_at').default(sql`CURRENT_TIMESTAMP`),
    isPublic: integer('is_public', { mode: 'boolean' }).default(false),
    viewCount: integer('view_count').default(0),
});

// AI Analyses table
export const aiAnalyses = sqliteTable('ai_analyses', {
    id: integer('id').primaryKey({ autoIncrement: true }),
    comparisonId: text('comparison_id').references(() => savedComparisons.id, { onDelete: 'set null' }),
    packageNames: text('package_names').notNull(), // JSON array
    analysisType: text('analysis_type').notNull(),
    modelUsed: text('model_used'),
    promptHash: text('prompt_hash'),
    analysisResult: text('analysis_result').notNull(),
    tokensUsed: integer('tokens_used'),
    createdAt: text('created_at').default(sql`CURRENT_TIMESTAMP`),
}, (table) => ({
    hashIdx: index('idx_ai_analyses_hash').on(table.promptHash, table.packageNames),
}));

// Package Alternatives table
export const packageAlternatives = sqliteTable('package_alternatives', {
    id: integer('id').primaryKey({ autoIncrement: true }),
    packageId: integer('package_id').notNull().references(() => packages.id, { onDelete: 'cascade' }),
    alternativePackageId: integer('alternative_package_id').notNull().references(() => packages.id, { onDelete: 'cascade' }),
    similarityScore: real('similarity_score'),
    reason: text('reason'),
}, (table) => ({
    uniquePair: unique().on(table.packageId, table.alternativePackageId),
}));
