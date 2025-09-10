/**
 * @fileoverview Home Page Component
 * @description The main landing page for the cryptocurrency price tracker application.
 * Displays welcome message and navigation links to admin panel and documentation.
 *
 * @author Price Tracker Team
 * @version 1.0.0
 */

import { headers as getHeaders } from 'next/headers.js'
import Image from 'next/image'
import { getPayload } from 'payload'
import React from 'react'
import { fileURLToPath } from 'url'

import config from '@/payload.config'
import './styles.css'

/**
 * Home Page Component
 * @description Renders the main landing page with user authentication check.
 * Shows personalized welcome message for authenticated users and provides navigation links.
 *
 * @returns {Promise<JSX.Element>} Home page JSX
 */
export default async function HomePage() {
  /**
   * Authentication Check
   * @description Retrieves user authentication status from request headers.
   * Used to personalize the welcome message and show appropriate content.
   */
  const headers = await getHeaders()
  const payloadConfig = await config
  const payload = await getPayload({ config: payloadConfig })
  const { user } = await payload.auth({ headers })

  /**
   * Development File URL
   * @description Creates a VS Code file URL for easy development navigation.
   * Allows developers to quickly open the source file from the browser.
   */
  const fileURL = `vscode://file/${fileURLToPath(import.meta.url)}`

  return (
    <div className="home">
      <div className="content">
        <picture>
          <source srcSet="https://raw.githubusercontent.com/payloadcms/payload/main/packages/ui/src/assets/payload-favicon.svg" />
          <Image
            alt="Payload Logo"
            height={65}
            src="https://raw.githubusercontent.com/payloadcms/payload/main/packages/ui/src/assets/payload-favicon.svg"
            width={65}
          />
        </picture>
        {!user && <h1>Welcome to your new project.</h1>}
        {user && <h1>Welcome back, {user.email}</h1>}
        <div className="links">
          <a
            className="admin"
            href={payloadConfig.routes.admin}
            rel="noopener noreferrer"
            target="_blank"
          >
            Go to admin panel
          </a>
          <a
            className="docs"
            href="https://payloadcms.com/docs"
            rel="noopener noreferrer"
            target="_blank"
          >
            Documentation
          </a>
        </div>
      </div>
      <div className="footer">
        <p>Update this page by editing</p>
        <a className="codeLink" href={fileURL}>
          <code>app/(frontend)/page.tsx</code>
        </a>
      </div>
    </div>
  )
}
