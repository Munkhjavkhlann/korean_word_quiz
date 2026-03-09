'use client'

import { useRef, useState } from 'react'
import { motion, useSpring, useTransform } from 'framer-motion'

interface MagneticButtonProps {
  children: React.ReactNode
  className?: string
  onClick?: () => void
  disabled?: boolean
  magneticStrength?: number
  hoverScale?: number
}

export function MagneticButton({
  children,
  className = '',
  onClick,
  disabled = false,
  magneticStrength = 0.4,
  hoverScale = 1.05,
}: MagneticButtonProps) {
  const ref = useRef<HTMLButtonElement>(null)
  const [isHovered, setIsHovered] = useState(false)

  const x = useSpring(0, { stiffness: 150, damping: 15, mass: 0.1 })
  const y = useSpring(0, { stiffness: 150, damping: 15, mass: 0.1 })

  const rotateX = useTransform(y, [-20, 20], [10, -10])
  const rotateY = useTransform(x, [-20, 20], [-10, 10])

  const handleMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (disabled || !ref.current) return

    const rect = ref.current.getBoundingClientRect()
    const centerX = rect.left + rect.width / 2
    const centerY = rect.top + rect.height / 2
    const distanceX = (e.clientX - centerX) * magneticStrength
    const distanceY = (e.clientY - centerY) * magneticStrength

    x.set(distanceX)
    y.set(distanceY)
  }

  const handleMouseLeave = () => {
    setIsHovered(false)
    x.set(0)
    y.set(0)
  }

  const handleMouseEnter = () => {
    setIsHovered(true)
  }

  return (
    <motion.button
      ref={ref}
      onClick={onClick}
      disabled={disabled}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onMouseEnter={handleMouseEnter}
      style={{
        x,
        y,
        rotateX,
        rotateY,
        transformPerspective: 600,
      }}
      whileTap={{ scale: 0.95 }}
      animate={{
        scale: isHovered && !disabled ? hoverScale : 1,
      }}
      transition={{
        scale: {
          type: 'spring',
          stiffness: 400,
          damping: 17,
        },
      }}
      className={className}
    >
      {children}
    </motion.button>
  )
}

interface MagneticLinkProps {
  children: React.ReactNode
  className?: string
  href?: string
  magneticStrength?: number
  hoverScale?: number
}

export function MagneticDiv({
  children,
  className = '',
  magneticStrength = 0.3,
  hoverScale = 1.03,
}: MagneticLinkProps) {
  const ref = useRef<HTMLDivElement>(null)
  const [isHovered, setIsHovered] = useState(false)

  const x = useSpring(0, { stiffness: 150, damping: 15, mass: 0.1 })
  const y = useSpring(0, { stiffness: 150, damping: 15, mass: 0.1 })

  const rotateX = useTransform(y, [-15, 15], [5, -5])
  const rotateY = useTransform(x, [-15, 15], [-5, 5])

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!ref.current) return

    const rect = ref.current.getBoundingClientRect()
    const centerX = rect.left + rect.width / 2
    const centerY = rect.top + rect.height / 2
    const distanceX = (e.clientX - centerX) * magneticStrength
    const distanceY = (e.clientY - centerY) * magneticStrength

    x.set(distanceX)
    y.set(distanceY)
  }

  const handleMouseLeave = () => {
    setIsHovered(false)
    x.set(0)
    y.set(0)
  }

  const handleMouseEnter = () => {
    setIsHovered(true)
  }

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onMouseEnter={handleMouseEnter}
      style={{
        x,
        y,
        rotateX,
        rotateY,
        transformPerspective: 600,
      }}
      whileTap={{ scale: 0.97 }}
      animate={{
        scale: isHovered ? hoverScale : 1,
      }}
      transition={{
        scale: {
          type: 'spring',
          stiffness: 400,
          damping: 17,
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  )
}
