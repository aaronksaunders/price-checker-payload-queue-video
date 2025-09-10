/**
 * @fileoverview Payload CMS Configuration for Cryptocurrency Price Tracker
 * @description Main configuration file that defines collections, database, jobs, and admin settings.
 * Integrates with PostgreSQL database and includes scheduled job processing for price monitoring.
 *
 * @author Price Tracker Team
 * @version 1.0.0
 */

// storage-adapter-import-placeholder
import { postgresAdapter } from '@payloadcms/db-postgres'
import { payloadCloudPlugin } from '@payloadcms/payload-cloud'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import path from 'path'
import { buildConfig } from 'payload'
import { fileURLToPath } from 'url'
import sharp from 'sharp'

import { Users } from './collections/Users'
import { Trackers } from './collections/Trackers'
import { processTrackersTask } from './tasks/process-trackers'

/**
 * File path utilities for ES modules
 * @description Gets the current file path and directory for use in configuration
 */
const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

/**
 * Main Payload CMS Configuration
 * @description Exports the complete Payload configuration with all collections, database settings, and job processing.
 * @returns {Config} Complete Payload configuration object
 */
export default buildConfig({
  /**
   * Admin Panel Configuration
   * @description Configures the admin interface with user authentication and import mapping.
   */
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
  },

  /**
   * Collections Configuration
   * @description Defines all data collections including Users and Trackers.
   * @see ./collections/Users.ts
   * @see ./collections/Trackers.ts
   */
  collections: [Users, Trackers],

  /**
   * Rich Text Editor
   * @description Configures Lexical editor for rich text content editing.
   */
  editor: lexicalEditor(),

  /**
   * Security Configuration
   * @description Sets the secret key for JWT token signing and encryption.
   * @requires PAYLOAD_SECRET environment variable
   */
  secret: process.env.PAYLOAD_SECRET || '',

  /**
   * TypeScript Configuration
   * @description Generates TypeScript types for all collections and fields.
   * Outputs to payload-types.ts for type safety across the application.
   */
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },

  /**
   * Database Configuration
   * @description Configures PostgreSQL database connection using connection pooling.
   * @requires DATABASE_URI environment variable
   * @see https://payloadcms.com/docs/database/overview
   */
  db: postgresAdapter({
    pool: {
      connectionString: process.env.DATABASE_URI || '',
    },
  }),

  /**
   * Image Processing
   * @description Configures Sharp for image optimization and resizing.
   * @see https://sharp.pixelplumbing.com/
   */
  sharp,

  /**
   * Job Queue Configuration
   * @description Configures background job processing for price monitoring.
   * - processTrackersTask: Scheduled task that runs every minute
   * - autoRun: Processes queued jobs every minute
   * @see ./tasks/process-trackers.ts
   */
  jobs: {
    tasks: [processTrackersTask],
    autoRun: [
      {
        cron: '* * * * *', // Process jobs every minute
        queue: 'tracker-queue',
      },
    ],
    jobsCollectionOverrides: ({ defaultJobsCollection }) => {
      if (!defaultJobsCollection.admin) {
        defaultJobsCollection.admin = {}
      }

      defaultJobsCollection.admin.hidden = false
      return defaultJobsCollection
    },
  },

  /**
   * Plugins Configuration
   * @description Loads additional Payload plugins for enhanced functionality.
   * - payloadCloudPlugin: Cloud hosting integration
   */
  plugins: [
    payloadCloudPlugin(),
    // storage-adapter-placeholder
  ],
})
