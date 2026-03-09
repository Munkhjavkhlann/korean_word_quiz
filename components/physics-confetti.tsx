'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import Matter from 'matter-js'

interface PhysicsConfettiProps {
  show: boolean
}

const COLORS = ['#FF6B9D', '#7DD3FC', '#6EE7B7', '#FBBF24', '#C4B5FD', '#F472B6', '#34D399', '#F97316']

export function PhysicsConfetti({ show }: PhysicsConfettiProps) {
  const sceneRef = useRef<HTMLDivElement>(null)
  const engineRef = useRef<Matter.Engine | null>(null)
  const renderRef = useRef<Matter.Render | null>(null)
  const runnerRef = useRef<Matter.Runner | null>(null)
  const floorRef = useRef<Matter.Body | null>(null)
  const [isActive, setIsActive] = useState(false)
  const bodiesRef = useRef<Matter.Body[]>([])
  const hasSpawnedRef = useRef(false)
  const isDroppingRef = useRef(false)

  const dropFloor = useCallback(() => {
    if (!floorRef.current || !engineRef.current || isDroppingRef.current) return
    isDroppingRef.current = true

    // Make the floor dynamic so it falls
    Matter.Body.setStatic(floorRef.current, false)
    
    // Give it some downward velocity to fall faster
    Matter.Body.setVelocity(floorRef.current, { x: 0, y: 20 })
    
    // Also give all confetti pieces a little push downward
    bodiesRef.current.forEach(body => {
      Matter.Body.setVelocity(body, {
        x: body.velocity.x,
        y: body.velocity.y + 5,
      })
    })

    // Wait for everything to fall off screen, then cleanup
    setTimeout(() => {
      if (engineRef.current) {
        // Remove all confetti bodies
        bodiesRef.current.forEach(body => {
          Matter.Composite.remove(engineRef.current!.world, body)
        })
        bodiesRef.current = []
        
        // Reset floor to static and put it back
        if (floorRef.current) {
          Matter.Body.setStatic(floorRef.current, true)
          Matter.Body.setPosition(floorRef.current, {
            x: window.innerWidth / 2,
            y: window.innerHeight + 30,
          })
          Matter.Body.setVelocity(floorRef.current, { x: 0, y: 0 })
        }
      }
      hasSpawnedRef.current = false
      isDroppingRef.current = false
      setIsActive(false)
    }, 1500)
  }, [])

  const spawnConfetti = useCallback(() => {
    if (!engineRef.current || hasSpawnedRef.current) return
    hasSpawnedRef.current = true

    const width = window.innerWidth
    const shapes: Matter.Body[] = []

    // Create lots of confetti shapes
    for (let i = 0; i < 45; i++) {
      const x = Math.random() * width
      const y = -50 - Math.random() * 400
      const color = COLORS[Math.floor(Math.random() * COLORS.length)]
      const shapeType = Math.floor(Math.random() * 5)
      
      let body: Matter.Body

      if (shapeType === 0) {
        // Circle
        body = Matter.Bodies.circle(x, y, 10 + Math.random() * 12, {
          restitution: 0.7,
          friction: 0.3,
          frictionAir: 0.008,
          render: {
            fillStyle: color,
          },
          angle: Math.random() * Math.PI * 2,
          angularVelocity: (Math.random() - 0.5) * 0.3,
        })
      } else if (shapeType === 1) {
        // Rectangle
        const w = 12 + Math.random() * 14
        const h = w * (0.5 + Math.random() * 0.3)
        body = Matter.Bodies.rectangle(x, y, w, h, {
          restitution: 0.6,
          friction: 0.4,
          frictionAir: 0.01,
          render: {
            fillStyle: color,
          },
          angle: Math.random() * Math.PI * 2,
          angularVelocity: (Math.random() - 0.5) * 0.35,
        })
      } else if (shapeType === 2) {
        // Star (pentagon)
        body = Matter.Bodies.polygon(x, y, 5, 10 + Math.random() * 10, {
          restitution: 0.65,
          friction: 0.35,
          frictionAir: 0.009,
          render: {
            fillStyle: color,
          },
          angle: Math.random() * Math.PI * 2,
          angularVelocity: (Math.random() - 0.5) * 0.28,
        })
      } else if (shapeType === 3) {
        // Triangle
        body = Matter.Bodies.polygon(x, y, 3, 12 + Math.random() * 10, {
          restitution: 0.55,
          friction: 0.4,
          frictionAir: 0.012,
          render: {
            fillStyle: color,
          },
          angle: Math.random() * Math.PI * 2,
          angularVelocity: (Math.random() - 0.5) * 0.32,
        })
      } else {
        // Hexagon
        body = Matter.Bodies.polygon(x, y, 6, 10 + Math.random() * 8, {
          restitution: 0.6,
          friction: 0.35,
          frictionAir: 0.01,
          render: {
            fillStyle: color,
          },
          angle: Math.random() * Math.PI * 2,
          angularVelocity: (Math.random() - 0.5) * 0.25,
        })
      }

      // Add some initial velocity with more horizontal spread
      Matter.Body.setVelocity(body, {
        x: (Math.random() - 0.5) * 10,
        y: Math.random() * 4 + 2,
      })

      shapes.push(body)
    }

    Matter.Composite.add(engineRef.current.world, shapes)
    bodiesRef.current = shapes
  }, [])

  useEffect(() => {
    if (!sceneRef.current) return

    // Create engine with slightly stronger gravity
    const engine = Matter.Engine.create({
      gravity: { x: 0, y: 1.2 },
    })
    engineRef.current = engine

    // Create renderer
    const render = Matter.Render.create({
      element: sceneRef.current,
      engine: engine,
      options: {
        width: window.innerWidth,
        height: window.innerHeight,
        wireframes: false,
        background: 'transparent',
        pixelRatio: Math.min(window.devicePixelRatio, 2),
      },
    })
    renderRef.current = render

    // Create floor (will be dropped when show becomes false)
    const floor = Matter.Bodies.rectangle(
      window.innerWidth / 2,
      window.innerHeight + 30,
      window.innerWidth * 2,
      60,
      { 
        isStatic: true,
        render: { visible: false },
        friction: 0.9,
        restitution: 0.3,
      }
    )
    floorRef.current = floor

    const leftWall = Matter.Bodies.rectangle(
      -30,
      window.innerHeight / 2,
      60,
      window.innerHeight * 3,
      { 
        isStatic: true,
        render: { visible: false },
        restitution: 0.5,
      }
    )

    const rightWall = Matter.Bodies.rectangle(
      window.innerWidth + 30,
      window.innerHeight / 2,
      60,
      window.innerHeight * 3,
      { 
        isStatic: true,
        render: { visible: false },
        restitution: 0.5,
      }
    )

    Matter.Composite.add(engine.world, [floor, leftWall, rightWall])

    // Create runner
    const runner = Matter.Runner.create()
    runnerRef.current = runner

    // Run the engine and renderer
    Matter.Render.run(render)
    Matter.Runner.run(runner, engine)

    // Handle resize
    const handleResize = () => {
      if (render.canvas) {
        render.canvas.width = window.innerWidth
        render.canvas.height = window.innerHeight
        render.options.width = window.innerWidth
        render.options.height = window.innerHeight
        
        // Update floor position
        if (floorRef.current && Matter.Body.isStatic(floorRef.current)) {
          Matter.Body.setPosition(floorRef.current, {
            x: window.innerWidth / 2,
            y: window.innerHeight + 30,
          })
        }
        Matter.Body.setPosition(rightWall, {
          x: window.innerWidth + 30,
          y: window.innerHeight / 2,
        })
      }
    }

    window.addEventListener('resize', handleResize)

    return () => {
      window.removeEventListener('resize', handleResize)
      Matter.Render.stop(render)
      Matter.Runner.stop(runner)
      Matter.Engine.clear(engine)
      if (render.canvas) {
        render.canvas.remove()
      }
    }
  }, [])

  // Spawn confetti when show becomes true
  useEffect(() => {
    if (show && !isActive && !isDroppingRef.current) {
      setIsActive(true)
      spawnConfetti()
    }
  }, [show, isActive, spawnConfetti])

  // Drop floor when show becomes false
  useEffect(() => {
    if (!show && isActive && !isDroppingRef.current) {
      dropFloor()
    }
  }, [show, isActive, dropFloor])

  return (
    <div
      ref={sceneRef}
      className="fixed inset-0 pointer-events-none z-50"
      style={{ 
        opacity: isActive ? 1 : 0,
      }}
    />
  )
}
