/**
 * @fileoverview Users Collection Configuration
 * @description Defines the Users collection schema for authentication and user management.
 * Provides basic user authentication with email-based login for the price tracker application.
 *
 * @author Price Tracker Team
 * @version 1.0.0
 */

import type { CollectionConfig } from 'payload'

/**
 * Users Collection Configuration
 * @description Defines the schema for user authentication and management.
 * Uses email-based authentication with Payload's built-in auth system.
 *
 * @type {CollectionConfig}
 */
export const Users: CollectionConfig = {
  slug: 'users',
  admin: {
    useAsTitle: 'email',
  },
  /**
   * Authentication Configuration
   * @description Enables authentication for this collection.
   * Users can log in with email/password and access the admin panel.
   */
  auth: true,
  fields: [
    // Email added by default
    // Add more fields as needed
  ],
}
