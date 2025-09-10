/**
 * @fileoverview Trackers Collection Configuration
 * @description Defines the Trackers collection schema for cryptocurrency price monitoring.
 * Includes fields for trigger configuration, user association, and trigger tracking.
 *
 * @author Price Tracker Team
 * @version 1.0.0
 */

import { User } from '@/payload-types'
import type { CollectionConfig } from 'payload'

/**
 * Trackers Collection Configuration
 * @description Defines the schema for cryptocurrency price trackers including trigger types,
 * user associations, and audit fields for tracking trigger events.
 *
 * @type {CollectionConfig}
 */
export const Trackers: CollectionConfig = {
  slug: 'trackers',
  admin: {
    useAsTitle: 'coinId',
    defaultColumns: [
      'coinId',
      'triggerType',
      'status',
      'triggerDescription',
      'upperBound',
      'lowerBound',
      'upperPercentage',
      'lowerPercentage',
      'triggeredAt',
      'triggeredPrice',
      'user',
    ],
  },
  /**
   * Access Control Configuration
   * @description Defines user permissions for tracker operations.
   * Ensures users can only access their own trackers for security and data isolation.
   */
  access: {
    /**
     * Create Access
     * @description Only authenticated users can create new trackers.
     * @param {Object} params - Access control parameters
     * @param {Object} params.req - Request object containing user information
     * @returns {boolean} True if user is authenticated, false otherwise
     */
    create: ({ req: { user } }) => !!user, // Only authenticated users can create a tracker

    /**
     * Read Access
     * @description Users can only read their own trackers.
     * @param {Object} params - Access control parameters
     * @param {Object} params.req - Request object containing user information
     * @returns {Object|boolean} Query filter for user's trackers or false if not authenticated
     */
    read: ({ req: { user } }) => (user ? { user: { equals: user.id } } : false),

    /**
     * Update Access
     * @description Users can only update their own trackers.
     * @param {Object} params - Access control parameters
     * @param {Object} params.req - Request object containing user information
     * @returns {Object|boolean} Query filter for user's trackers or false if not authenticated
     */
    update: ({ req: { user } }) => (user ? { user: { equals: user.id } } : false),

    /**
     * Delete Access
     * @description Users can only delete their own trackers.
     * @param {Object} params - Access control parameters
     * @param {Object} params.req - Request object containing user information
     * @returns {Object|boolean} Query filter for user's trackers or false if not authenticated
     */
    delete: ({ req: { user } }) => (user ? { user: { equals: user.id } } : false),
  },
  /**
   * Collection Hooks
   * @description Defines lifecycle hooks that run before data changes.
   * Handles user assignment and automatic base price setting for percentage trackers.
   */
  hooks: {
    beforeChange: [
      /**
       * Before Change Hook
       * @description Executes before creating or updating a tracker.
       * Sets the user ID and automatically fetches base price for percentage trackers.
       *
       * @param {Object} params - Hook parameters
       * @param {Object} params.req - Request object containing user information
       * @param {Object} params.data - Tracker data being saved
       * @param {string} params.operation - Operation type ('create' or 'update')
       * @returns {Object} Modified tracker data
       */
      async ({ req, data, operation }) => {
        // Set the user for the tracker
        if (req.user) {
          data.user = req.user.id
        }

        /**
         * Automatic Base Price Setting for Percentage Trackers
         * @description For percentage-based trackers, automatically fetches and sets the current price
         * as the base price if not provided by the user. This ensures accurate percentage calculations.
         *
         * @example
         * User creates percentage tracker for Bitcoin without base price
         * Hook fetches current Bitcoin price ($50,000) and sets it as basePrice
         * Tracker will now calculate percentage changes from $50,000
         */
        if (data.triggerType === 'percentage' && !data.basePrice) {
          try {
            // Fetch current price from CoinGecko
            const response = await fetch(
              `https://api.coingecko.com/api/v3/simple/price?ids=${data.coinId}&vs_currencies=usd&t=${Date.now()}`,
              {
                method: 'GET',
                headers: {
                  'Cache-Control': 'no-cache, no-store, must-revalidate',
                  Pragma: 'no-cache',
                  Expires: '0',
                  'User-Agent': 'Payload-CMS-Price-Tracker/1.0',
                },
              },
            )
            if (response.ok) {
              const priceData = await response.json()
              const currentPrice = priceData[data.coinId]?.usd
              if (typeof currentPrice === 'number') {
                data.basePrice = currentPrice
                console.log(
                  `[HOOK] Set base price for ${data.coinId} to $${currentPrice} (${operation})`,
                )
              }
            }
          } catch (error) {
            console.error(`[HOOK] Failed to fetch base price for ${data.coinId}:`, error)
          }
        }

        return data
      },
    ],
  },
  fields: [
    {
      name: 'coinId',
      type: 'text',
      label: 'CoinGecko Coin ID',
      required: true,
      admin: {
        description: "The ID from CoinGecko (e.g., 'bitcoin', 'ethereum', 'cardano').",
      },
    },
    {
      name: 'triggerType',
      type: 'radio',
      options: [
        { label: 'Absolute Price (USD)', value: 'price' },
        { label: 'Percentage Change (%)', value: 'percentage' },
      ],
      defaultValue: 'price',
      required: true,
      admin: {
        description: 'Choose whether to track absolute price or percentage change.',
        layout: 'horizontal',
      },
    },
    {
      name: 'upperBound',
      type: 'number',
      label: 'Upper Bound',
      required: true,
      admin: {
        description: 'Notify me when the price goes ABOVE this value (USD or %).',
        condition: (data) => data.triggerType === 'price',
      },
    },
    {
      name: 'lowerBound',
      type: 'number',
      label: 'Lower Bound',
      required: true,
      admin: {
        description: 'Notify me when the price goes BELOW this value (USD or %).',
        condition: (data) => data.triggerType === 'price',
      },
    },
    {
      name: 'upperPercentage',
      type: 'number',
      label: 'Upper Percentage (%)',
      required: true,
      admin: {
        description: 'Notify me when the price goes ABOVE this percentage change.',
        condition: (data) => data.triggerType === 'percentage',
      },
    },
    {
      name: 'lowerPercentage',
      type: 'number',
      label: 'Lower Percentage (%)',
      required: true,
      admin: {
        description: 'Notify me when the price goes BELOW this percentage change.',
        condition: (data) => data.triggerType === 'percentage',
      },
    },
    {
      name: 'basePrice',
      type: 'number',
      label: 'Base Price (USD)',
      admin: {
        description:
          'The reference price for percentage calculations. If not set, uses current price when tracker is created.',
        condition: (data) => data.triggerType === 'percentage',
      },
    },
    {
      name: 'status',
      type: 'radio',
      options: ['active', 'triggered'],
      defaultValue: 'active',
      required: true,
      admin: {
        layout: 'horizontal',
      },
    },
    {
      name: 'triggerDescription',
      type: 'textarea',
      label: 'Trigger Description',
      admin: {
        readOnly: true,
        description: 'A plain English description of what this tracker will alert you about.',
        style: {
          backgroundColor: '#f8f9fa',
          border: '1px solid #e9ecef',
          borderRadius: '6px',
          padding: '12px',
          fontSize: '14px',
          color: '#212529',
          fontFamily: 'system-ui, -apple-system, sans-serif',
          fontWeight: '600',
          lineHeight: '1.5',
          minHeight: '60px',
        },
      },
      hooks: {
        beforeChange: [
          async ({ data }) => {
            if (!data) return 'Trigger not configured'

            if (data.triggerType === 'price') {
              const upperText = data.upperBound ? `rises above $${data.upperBound}` : ''
              const lowerText = data.lowerBound ? `drops below $${data.lowerBound}` : ''
              const conditions = [upperText, lowerText].filter(Boolean)

              if (conditions.length === 0) {
                return 'Price trigger not configured'
              } else if (conditions.length === 1) {
                return `Alert me when ${data.coinId?.toUpperCase() || 'coin'} ${conditions[0]}`
              } else {
                return `Alert me when ${data.coinId?.toUpperCase() || 'coin'} ${conditions[0]} or ${conditions[1]}`
              }
            } else if (data.triggerType === 'percentage') {
              const upperText = data.upperPercentage ? `rises ${data.upperPercentage}%` : ''
              const lowerText = data.lowerPercentage
                ? `drops ${Math.abs(data.lowerPercentage)}%`
                : ''
              const conditions = [upperText, lowerText].filter(Boolean)

              if (conditions.length === 0) {
                return 'Percentage trigger not configured'
              } else {
                let basePriceText = 'current price'

                // If no base price is set, try to fetch current price
                if (!data.basePrice && data.coinId) {
                  try {
                    const response = await fetch(
                      `https://api.coingecko.com/api/v3/simple/price?ids=${data.coinId}&vs_currencies=usd`,
                    )
                    if (response.ok) {
                      const priceData = await response.json()
                      const currentPrice = priceData[data.coinId]?.usd
                      if (typeof currentPrice === 'number') {
                        basePriceText = `$${currentPrice} (current price)`
                      }
                    }
                  } catch (error) {
                    // If fetch fails, keep "current price"
                  }
                } else if (data.basePrice) {
                  basePriceText = `$${data.basePrice}`
                }

                if (conditions.length === 1) {
                  return `Alert me when ${data.coinId?.toUpperCase() || 'coin'} ${conditions[0]} from ${basePriceText}`
                } else {
                  return `Alert me when ${data.coinId?.toUpperCase() || 'coin'} ${conditions[0]} or ${conditions[1]} from ${basePriceText}`
                }
              }
            }
            return 'Trigger not configured'
          },
        ],
      },
    },
    {
      name: 'triggeredAt',
      type: 'date',
      label: 'Triggered At',
      admin: {
        description: 'The date and time when the tracker was triggered.',
        readOnly: true,
      },
    },
    {
      name: 'triggeredPrice',
      type: 'number',
      label: 'Triggered Price (USD)',
      admin: {
        description: 'The price at which the tracker was triggered.',
        readOnly: true,
      },
    },
    {
      name: 'triggerReason',
      type: 'select',
      options: [
        { label: 'Price rose above upper bound', value: 'upper_bound_exceeded' },
        { label: 'Price dropped below lower bound', value: 'lower_bound_exceeded' },
      ],
      admin: {
        description: 'The reason why the tracker was triggered.',
        readOnly: true,
      },
    },
    {
      name: 'user',
      type: 'relationship',
      relationTo: 'users',
      required: true,
      admin: {
        // We still hide this from the admin UI because it's set automatically.
        hidden: true,
      },
    },
  ],
}
