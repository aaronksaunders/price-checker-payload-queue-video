/**
 * @fileoverview Frontend Root Layout Component
 * @description Defines the root layout for the public frontend pages.
 * Provides basic HTML structure and global styles for the cryptocurrency price tracker.
 *
 * @author Price Tracker Team
 * @version 1.0.0
 */

import React from 'react'
import './styles.css'

/**
 * Page Metadata Configuration
 * @description Sets the default metadata for all frontend pages.
 * Can be overridden by individual pages as needed.
 */
export const metadata = {
  description: 'A cryptocurrency price tracking application built with Payload CMS and Next.js.',
  title: 'Cryptocurrency Price Tracker',
}

/**
 * Root Layout Component
 * @description The main layout component that wraps all frontend pages.
 * Provides the basic HTML structure and applies global styles.
 *
 * @param {Object} props - Component props
 * @param {React.ReactNode} props.children - Child components to render
 * @returns {JSX.Element} Root layout JSX
 */
export default async function RootLayout(props: { children: React.ReactNode }) {
  const { children } = props

  return (
    <html lang="en">
      <body>
        <main>{children}</main>
      </body>
    </html>
  )
}
