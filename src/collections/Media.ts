/**
 * @fileoverview Media Collection Configuration
 * @description Defines the Media collection schema for file uploads and asset management.
 * Handles image and file uploads with alt text for accessibility.
 *
 * @author Price Tracker Team
 * @version 1.0.0
 */

import type { CollectionConfig } from 'payload'

/**
 * Media Collection Configuration
 * @description Defines the schema for media file uploads and management.
 * Supports image optimization and provides public read access for uploaded files.
 *
 * @type {CollectionConfig}
 */
export const Media: CollectionConfig = {
  slug: 'media',
  /**
   * Access Control Configuration
   * @description Allows public read access to media files.
   * This enables uploaded images to be accessible via public URLs.
   */
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      required: true,
    },
  ],
  /**
   * Upload Configuration
   * @description Enables file upload functionality for this collection.
   * Files are processed and optimized using Sharp for image resizing.
   */
  upload: true,
}
