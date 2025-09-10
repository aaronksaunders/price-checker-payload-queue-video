/**
 * @fileoverview Custom API Route Example
 * @description Example of a custom API route in the Next.js application.
 * Demonstrates how to create custom endpoints outside of Payload's auto-generated API routes.
 *
 * @author Price Tracker Team
 * @version 1.0.0
 */

import configPromise from '@payload-config'
import { getPayload } from 'payload'

/**
 * Custom GET Route Handler
 * @description Example custom API endpoint that initializes Payload and returns a JSON response.
 * This demonstrates how to create custom API routes alongside Payload's auto-generated routes.
 *
 * @param {Request} request - The incoming HTTP request object
 * @returns {Promise<Response>} JSON response with example message
 */
export const GET = async (request: Request) => {
  /**
   * Initialize Payload Instance
   * @description Gets a Payload instance for database operations.
   * This is required for any custom routes that need to interact with Payload collections.
   */
  const payload = await getPayload({
    config: configPromise,
  })

  return Response.json({
    message: 'This is an example of a custom route.',
  })
}
