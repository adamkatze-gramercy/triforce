// Hit detection utilities - PRESERVES EXACT ORIGINAL LOGIC
export class HitDetection {
  constructor() {
    this.BEAM_HALF_WIDTH = 30 // match visual beam width (60px / 2 = 30px)
    this.BEAM_TOP = 0
    // Updated for new target dimensions (81x142)
    this.TARGET_HALF_WIDTH = 40.5  // 81px / 2 = 40.5px
    this.TARGET_HALF_HEIGHT = 71   // 142px / 2 = 71px
    this.CIRCLE_HALF_WIDTH = 40.5  // Same as target - 81px / 2 = 40.5px
    this.CIRCLE_HALF_HEIGHT = 71   // Same as target - 142px / 2 = 71px
  }

  getBeamBottom(windowHeight) {
    return windowHeight - 120 // Above bottom bar
  }

  getBeamCenterX(color, controlGroupPosition) {
    // Each control icon is 60px wide, positioned at +0, +100, +200
    // Beam is centered on icon, so we add 30px to get to icon center
    switch (color) {
      case 'yellow': return controlGroupPosition.x + 0 + 30   // A key - left position + center offset
      case 'blue':   return controlGroupPosition.x + 100 + 30  // S key - middle position + center offset
      case 'purple': return controlGroupPosition.x + 200 + 30  // D key - right position + center offset
      default: return 0
    }
  }

  checkTargetHit(beamCenterX, targetX, targetY, windowHeight) {
    const beamTop = this.BEAM_TOP
    const beamBottom = this.getBeamBottom(windowHeight)
    
    // Check if target is within beam's vertical range (using target's center point)
    const inVerticalRange = (targetY + this.TARGET_HALF_HEIGHT >= beamTop) && 
                           (targetY - this.TARGET_HALF_HEIGHT <= beamBottom)
    if (!inVerticalRange) return false
    
    // Check horizontal intersection
    const targetLeft = targetX - this.TARGET_HALF_WIDTH
    const targetRight = targetX + this.TARGET_HALF_WIDTH
    const beamLeft = beamCenterX - this.BEAM_HALF_WIDTH
    const beamRight = beamCenterX + this.BEAM_HALF_WIDTH
    
    return targetRight >= beamLeft && targetLeft <= beamRight
  }

  checkCircleHit(beamCenterX, circle, getCircleDisplayY, windowHeight) {
    // Target center point (targets are now 81x142, so center is at 40.5, 71)
    const cx = circle.x + this.CIRCLE_HALF_WIDTH
    const cy = getCircleDisplayY(circle) + this.CIRCLE_HALF_HEIGHT
    
    const beamTop = this.BEAM_TOP
    const beamBottom = this.getBeamBottom(windowHeight)
    
    const inVerticalRange = (cy + this.CIRCLE_HALF_HEIGHT >= beamTop) && 
                           (cy - this.CIRCLE_HALF_HEIGHT <= beamBottom)
    if (!inVerticalRange) return false
    
    const circleLeft = cx - this.CIRCLE_HALF_WIDTH
    const circleRight = cx + this.CIRCLE_HALF_WIDTH
    const beamLeft = beamCenterX - this.BEAM_HALF_WIDTH
    const beamRight = beamCenterX + this.BEAM_HALF_WIDTH
    
    return circleRight >= beamLeft && circleLeft <= beamRight
  }

  // Debug mode hit checking - EXACT ORIGINAL LOGIC
  checkDebugHits(color, beamCenterX, activeCircles, triforceChains, triforcePositions, getCircleDisplayY, windowHeight) {
    const beamTop = this.BEAM_TOP
    const beamBottom = this.getBeamBottom(windowHeight)
    const hitCircles = new Set()
    let hitCount = 0
    
    // Check floating yellow targets - UPDATED FOR NEW DIMENSIONS
    activeCircles.forEach(c => {
      if (c.color !== 'yellow') return // Only yellow targets spawn
      
      const cx = c.x + this.CIRCLE_HALF_WIDTH
      const cy = getCircleDisplayY(c) + this.CIRCLE_HALF_HEIGHT
      
      const inVerticalRange = (cy + this.CIRCLE_HALF_HEIGHT >= beamTop) && (cy - this.CIRCLE_HALF_HEIGHT <= beamBottom)
      if (!inVerticalRange) return
      
      const circleLeft = cx - this.CIRCLE_HALF_WIDTH
      const circleRight = cx + this.CIRCLE_HALF_WIDTH
      const beamLeft = beamCenterX - this.BEAM_HALF_WIDTH
      const beamRight = beamCenterX + this.BEAM_HALF_WIDTH
      
      const horizontalOverlap = circleRight >= beamLeft && circleLeft <= beamRight
      
      if (horizontalOverlap && color === 'yellow') {
        console.log(`Debug: Yellow target ${c.id} at (${cx}, ${cy}) is HIT`)
        hitCircles.add(c.id)
        hitCount++
      }
    })
    
    // Check triforce targets (blue/purple) across all chains - UPDATED FOR NEW DIMENSIONS
    if (color === 'blue') {
      triforceChains.forEach(chain => {
        if (chain.progress !== 1) return
        const pos = triforcePositions.blue
        const targetX = chain.x + pos.hitOffsetX + this.TARGET_HALF_WIDTH
        const targetY = chain.y + pos.hitOffsetY + this.TARGET_HALF_HEIGHT
        if (this.checkTargetHit(beamCenterX, targetX, targetY, windowHeight)) {
          console.log(`Debug: Blue target on chain ${chain.id} at (${targetX}, ${targetY}) is HIT`)
          hitCount++
        }
      })
    }
    
    if (color === 'purple') {
      triforceChains.forEach(chain => {
        if (chain.progress !== 2) return
        const pos = triforcePositions.purple
        const targetX = chain.x + pos.hitOffsetX + this.TARGET_HALF_WIDTH
        const targetY = chain.y + pos.hitOffsetY + this.TARGET_HALF_HEIGHT
        if (this.checkTargetHit(beamCenterX, targetX, targetY, windowHeight)) {
          console.log(`Debug: Purple target on chain ${chain.id} at (${targetX}, ${targetY}) is HIT`)
          hitCount++
        }
      })
    }
    
    console.log(`Debug: Found ${hitCount} ${color} targets in beam`)
    return { hitCount, hitCircles }
  }

  // Main hit detection - EXACT ORIGINAL LOGIC PRESERVED
  processHits(color, beamCenterX, activeCircles, triforceChains, triforcePositions, getCircleDisplayY, windowHeight) {
    const hits = {
      circles: [],
      chains: [],
      hitSomething: false
    }

    if (color === 'yellow') {
      // Shoot yellow beam at yellow targets to create new triforce chains - EXACT ORIGINAL
      const hitTargets = []
      
      // Find all yellow targets in beam path - EXACT ORIGINAL
      activeCircles.forEach((c, index) => {
        if (c.color !== 'yellow') return
        
        if (this.checkCircleHit(beamCenterX, c, getCircleDisplayY, windowHeight)) {
          hitTargets.push({ circle: c, index })
        }
      })
      
      hits.circles = hitTargets
      hits.hitSomething = hitTargets.length > 0
      
    } else if (color === 'blue') {
      // Shoot blue beam at blue triforce targets to progress chains - UPDATED FOR NEW DIMENSIONS
      const hitChains = []
      
      triforceChains.forEach(chain => {
        if (chain.progress !== 1) return // Only chains waiting for blue (progress 1)
        
        const pos = triforcePositions.blue
        const targetX = chain.x + pos.hitOffsetX + this.TARGET_HALF_WIDTH
        const targetY = chain.y + pos.hitOffsetY + this.TARGET_HALF_HEIGHT
        
        if (this.checkTargetHit(beamCenterX, targetX, targetY, windowHeight)) {
          hitChains.push(chain)
        }
      })
      
      hits.chains = hitChains
      hits.hitSomething = hitChains.length > 0
      
    } else if (color === 'purple') {
      // Shoot purple beam at purple triforce targets to complete chains - UPDATED FOR NEW DIMENSIONS
      const hitChains = []
      
      triforceChains.forEach(chain => {
        if (chain.progress !== 2) return // Only chains waiting for purple (progress 2)
        
        
        const pos = triforcePositions.purple
        const targetX = chain.x + pos.hitOffsetX + this.TARGET_HALF_WIDTH
        const targetY = chain.y + pos.hitOffsetY + this.TARGET_HALF_HEIGHT
        
        if (this.checkTargetHit(beamCenterX, targetX, targetY, windowHeight)) {
          hitChains.push(chain)
        }
      })
      
      hits.chains = hitChains
      hits.hitSomething = hitChains.length > 0
    }

    return hits
  }
}

export const hitDetection = new HitDetection()