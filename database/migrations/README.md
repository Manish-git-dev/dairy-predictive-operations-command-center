# Database Migrations

This directory contains database migrations for the
Dairy Predictive Operations Command Center.

## Purpose

`schema.sql` represents the complete database structure for a
fresh installation.

Once the application has been deployed, existing database
structures should not normally be changed by manually editing
the production database.

Future schema changes should be introduced through versioned
migration files in this directory.

## Naming Convention

Use sequential migration names:

0001_initial_schema.sql
0002_add_example_field.sql
0003_create_example_index.sql

## Rules

1. Never delete historical migration files after deployment.
2. Migrations must be reviewed before production execution.
3. Backward compatibility should be considered for every change.
4. Destructive migrations require an explicit data migration or
   recovery plan.
5. Database backups must be available before high-risk production
   migrations.
6. Audit history must never be removed by a normal migration.
7. Tenant isolation constraints must not be weakened.
8. Production secrets must never be stored in migration files.

## Current Development Setup

For the initial local database:

1. Create the PostgreSQL database.
2. Run `database/schema.sql`.
3. Run `database/seeds/sample-data.sql`.
4. Generate real development user password hashes through the
   application seed script before testing authentication.

The application uses PostgreSQL and expects the database
configuration to be supplied through environment variables.
