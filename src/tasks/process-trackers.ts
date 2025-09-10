import type { TaskConfig, TaskHandlerResult } from 'payload'
import type { Tracker, User } from '../payload-types'
import { getPayload } from 'payload'

/**
 * Email sending function placeholder
 * @description Currently logs email details to console. In production, this should integrate with an email service like SendGrid, AWS SES, or Nodemailer.
 * @param {Object} params - Email parameters
 * @param {string} params.to - Recipient email address
 * @param {string} params.subject - Email subject line
 * @param {string} params.body - Email body content
 * @returns {Promise<void>} Promise that resolves when email is sent
 */
const sendEmail = async ({
  to,
  subject,
  body,
}: {
  to: string
  subject: string
  body: string
}): Promise<void> => {
  console.log(`[EMAIL] To: ${to}, Subject: ${subject}, Body: ${body}`)
  // TODO: Implement actual email sending logic here
  // Example: await sendGrid.send({ to, subject, body })
}

/**
 * Process Trackers Task Configuration
 * @description Scheduled task that monitors cryptocurrency prices and triggers alerts when conditions are met.
 * Runs every minute to check all active price trackers against current market prices.
 *
 * @type {TaskConfig<'process-trackers'>}
 */
export const processTrackersTask: TaskConfig<'process-trackers'> = {
  slug: 'process-trackers',
  schedule: [
    {
      cron: '* * * * *', // Run every minute
      queue: 'tracker-queue',
    },
  ],
  /**
   * Main task handler function
   * @description Fetches active trackers, retrieves current prices from CoinGecko API,
   * processes each tracker against trigger conditions, and sends alerts when triggered.
   * @returns {Promise<TaskHandlerResult<'process-trackers'>>} Task execution result
   */
  handler: async (): Promise<TaskHandlerResult<'process-trackers'>> => {
    console.log(`[TASK] Processing all active price trackers...`)

    /**
     * Initialize Payload instance
     * @description Dynamically imports the Payload configuration and initializes the Payload instance
     * for database operations and job processing.
     */
    const payload = await getPayload({
      config: await import('../payload.config.js').then((m) => m.default),
    })

    if (!payload) {
      console.error(`[TASK] Error: Could not initialize payload`)
      return { output: { error: 'Could not initialize payload' } }
    }

    try {
      /**
       * Fetch Active Trackers
       * @description Retrieves all trackers with status 'active' from the database.
       * Includes user relationship data for email notifications.
       */
      const { docs: activeTrackers } = await payload.find({
        collection: 'trackers',
        where: { status: { equals: 'active' } },
        limit: 1000,
        depth: 1,
      })

      if (activeTrackers.length === 0) {
        console.log(`[TASK] No active trackers found.`)
        return { output: { success: true } }
      }

      console.log(`[TASK] Found ${activeTrackers.length} active trackers to process.`)

      /**
       * Prepare Coin IDs for API Request
       * @description Extracts unique coin IDs from all active trackers to minimize API calls.
       * Uses Set to remove duplicates and joins with commas for CoinGecko API format.
       */
      const coinIds = [...new Set(activeTrackers.map((t: Tracker) => t.coinId))].join(',')
      console.log(`[TASK] Fetching prices for coins: ${coinIds}`)

      /**
       * Fetch Current Prices from CoinGecko API
       * @description Makes a single API call to CoinGecko to get current USD prices for all tracked coins.
       * Uses the free tier API endpoint with rate limiting considerations.
       * Includes cache-busting headers to ensure fresh data on every request.
       * @see https://www.coingecko.com/en/api/documentation
       */
      const response = await fetch(
        `https://api.coingecko.com/api/v3/simple/price?ids=${coinIds}&vs_currencies=usd&t=${Date.now()}`,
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
      if (!response.ok) {
        console.error(`[TASK] CoinGecko API call failed: ${response.status} ${response.statusText}`)
        throw new Error(`CoinGecko API call failed: ${response.status}`)
      }
      const priceData = await response.json()
      console.log(`[TASK] Received price data:`, priceData)

      /**
       * Process Each Tracker
       * @description Iterates through all active trackers and checks trigger conditions.
       * Each tracker is processed individually with error handling to prevent one failure from affecting others.
       */
      for (const tracker of activeTrackers) {
        try {
          const coinId = tracker.coinId
          const currentPrice = priceData[coinId]?.usd
          console.log(`[TASK] Processing tracker ${tracker.id} for ${coinId}: $${currentPrice}`)

          /**
           * Validate Tracker Data
           * @description Ensures we have valid price data and user information before processing.
           * Skips trackers with missing or invalid data to prevent errors.
           */
          if (typeof currentPrice !== 'number' || typeof tracker.user !== 'object') {
            console.log(`[TASK] Skipping tracker ${tracker.id} - invalid price or user data`)
            continue
          }

          const userEmail = tracker.user.email
          let notificationReason = ''
          let triggerReason: 'upper_bound_exceeded' | 'lower_bound_exceeded' | undefined
          let isTriggered = false

          /**
           * Price-Based Trigger Logic
           * @description Handles absolute price triggers where users set specific dollar amounts.
           * Triggers when current price crosses above upper bound or below lower bound.
           */
          if (tracker.triggerType === 'price') {
            // Absolute price triggers
            if (tracker.upperBound && currentPrice >= tracker.upperBound) {
              notificationReason = `has risen above your target of $${tracker.upperBound}`
              triggerReason = 'upper_bound_exceeded'
              isTriggered = true
            } else if (tracker.lowerBound && currentPrice <= tracker.lowerBound) {
              notificationReason = `has dropped below your target of $${tracker.lowerBound}`
              triggerReason = 'lower_bound_exceeded'
              isTriggered = true
            }
          } else if (tracker.triggerType === 'percentage') {
            /**
             * Percentage-Based Trigger Logic
             * @description Handles percentage change triggers where users set percentage thresholds.
             * Calculates percentage change from base price and triggers when thresholds are exceeded.
             *
             * @example
             * Base price: $100, Current: $95, Lower target: 5%
             * Change: -5%, Triggers: Yes (5% drop)
             *
             * @example
             * Base price: $100, Current: $105, Upper target: 10%
             * Change: +5%, Triggers: No (below 10% rise)
             */

            // Percentage change triggers - need a valid base price
            if (!tracker.basePrice) {
              console.log(`[TASK] Skipping percentage tracker ${tracker.id} - no base price set`)
              continue
            }

            const basePrice = tracker.basePrice
            const percentageChange = ((currentPrice - basePrice) / basePrice) * 100

            console.log(
              `[TASK] Percentage calculation for ${coinId}: base=${basePrice}, current=${currentPrice}, change=${percentageChange.toFixed(2)}%, upperTarget=${tracker.upperPercentage}, lowerTarget=${tracker.lowerPercentage}`,
            )

            /**
             * Upper Percentage Trigger
             * @description Triggers when price rises above the upper percentage threshold.
             * @param {number} tracker.upperPercentage - Percentage increase threshold (e.g., 10 for 10%)
             */
            if (tracker.upperPercentage && percentageChange >= tracker.upperPercentage) {
              notificationReason = `has risen ${percentageChange.toFixed(2)}% above your target of ${tracker.upperPercentage}%`
              triggerReason = 'upper_bound_exceeded'
              isTriggered = true
            } else if (
              tracker.lowerPercentage &&
              percentageChange <= -Math.abs(tracker.lowerPercentage)
            ) {
              /**
               * Lower Percentage Trigger
               * @description Triggers when price drops below the lower percentage threshold.
               * Converts positive lowerPercentage to negative for proper comparison.
               * @param {number} tracker.lowerPercentage - Percentage decrease threshold (e.g., 5 for 5% drop)
               * @example 5% drop target becomes -5% for comparison with negative percentageChange
               */
              const lowerPercentage = Math.abs(tracker.lowerPercentage)
              notificationReason = `has dropped ${Math.abs(percentageChange).toFixed(2)}% below your target of ${lowerPercentage}%`
              triggerReason = 'lower_bound_exceeded'
              isTriggered = true
            }
          }

          /**
           * Handle Triggered Alert
           * @description When a trigger condition is met, sends email notification and updates tracker status.
           * Includes detailed price information and deactivates the tracker to prevent duplicate alerts.
           */
          if (isTriggered) {
            const triggeredAt = new Date().toISOString()
            console.log(
              `[TASK] 🚨 TRIGGER: Tracker for ${userEmail} on ${coinId.toUpperCase()}. Price is $${currentPrice} at ${triggeredAt}.`,
            )

            /**
             * Generate Email Body
             * @description Creates appropriate email content based on trigger type.
             * Includes percentage change details for percentage triggers, or simple price info for price triggers.
             */
            const emailBody =
              tracker.triggerType === 'percentage' && tracker.basePrice
                ? `Hi there,\n\nThis is an alert that ${coinId} ${notificationReason}.\n\nBase price: $${tracker.basePrice}\nCurrent price: $${currentPrice}\nPercentage change: ${(((currentPrice - tracker.basePrice) / tracker.basePrice) * 100).toFixed(2)}%\n\nTriggered at: ${triggeredAt}\n\nThis tracker has now been deactivated.`
                : `Hi there,\n\nThis is an alert that ${coinId} ${notificationReason}.\n\nThe current price is $${currentPrice}.\n\nTriggered at: ${triggeredAt}\n\nThis tracker has now been deactivated.`

            /**
             * Send Email Notification
             * @description Sends alert email to the tracker owner with trigger details.
             */
            await sendEmail({
              to: userEmail,
              subject: `Price Alert for ${coinId.toUpperCase()}!`,
              body: emailBody,
            })

            /**
             * Update Tracker Status
             * @description Marks tracker as triggered and records trigger details for audit trail.
             * Prevents duplicate alerts by deactivating the tracker.
             */
            await payload.update({
              collection: 'trackers',
              id: tracker.id,
              data: {
                status: 'triggered',
                triggeredAt,
                triggeredPrice: currentPrice,
                triggerReason,
              },
            })
          }
        } catch (trackerError) {
          /**
           * Individual Tracker Error Handling
           * @description Catches errors for individual trackers to prevent one failure from stopping the entire process.
           * Logs the error and continues processing remaining trackers.
           */
          console.error(`[TASK] Error processing tracker ${tracker.id}:`, trackerError)
          // Continue processing other trackers even if one fails
        }
      }

      /**
       * Task Completion
       * @description Logs successful completion and returns success status.
       * All active trackers have been processed regardless of individual outcomes.
       */
      console.log('[TASK] Finished processing trackers.')
      return { output: { success: true } }
    } catch (error) {
      /**
       * Global Error Handling
       * @description Catches any errors that occur during the main task execution.
       * Returns error details for debugging and monitoring purposes.
       */
      console.error(`[TASK] Error processing trackers:`, error)
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred'
      return { output: { error: errorMessage } }
    }
  },
}
