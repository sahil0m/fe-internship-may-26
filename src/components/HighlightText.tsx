import { memo } from 'react'

interface HighlightTextProps {
  text: string
  highlight: string
  className?: string
}

/**
 * Component that highlights matching portions of text.
 * Used to show which parts of the result match the search query.
 */
export const HighlightText = memo(({ text, highlight, className = '' }: HighlightTextProps) => {
  // If no highlight term, return plain text
  if (!highlight.trim()) {
    return <span className={className}>{text}</span>
  }

  // Escape special regex characters in the highlight term
  const escapeRegex = (str: string) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  
  try {
    // Create case-insensitive regex to find all matches
    const regex = new RegExp(`(${escapeRegex(highlight)})`, 'gi')
    const parts = text.split(regex)

    return (
      <span className={className}>
        {parts.map((part, index) => {
          // Check if this part matches the highlight term (case-insensitive)
          const isHighlight = part.toLowerCase() === highlight.toLowerCase()
          
          return isHighlight ? (
            <mark 
              key={index} 
              className="bg-yellow-500/30 text-yellow-200 rounded px-0.5"
            >
              {part}
            </mark>
          ) : (
            <span key={index}>{part}</span>
          )
        })}
      </span>
    )
  } catch (error) {
    // Fallback to plain text if regex fails
    return <span className={className}>{text}</span>
  }
})

HighlightText.displayName = 'HighlightText'
