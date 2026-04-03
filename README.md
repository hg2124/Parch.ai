# Parch.ai - AI Puzzle Platformer

A shadow-themed puzzle platformer game featuring intelligent AI enemies and dynamic lighting mechanics.

## 🎮 How to Play

1. **Start the Game**: 
   - Double-click `run_game.bat` (Windows) or run `python -m http.server 8000` in terminal
   - Open your browser and go to `http://localhost:8000`

2. **Controls**:
   - **WASD** or **Arrow Keys**: Move player
   - **Space**: Jump
   - **E**: Interact with shadows (future feature)
   - **R**: Reset level

3. **Objective**:
   - Collect all shadow orbs (glowing blue/purple circles)
   - Avoid AI enemies (red/orange squares)
   - Reach the shadow portal (purple rotating portal) to complete the level

## 🤖 AI Features

The game features sophisticated AI enemies with multiple behavioral states:

- **Patrol**: Enemies move between waypoints
- **Chase**: Enemies actively pursue the player when detected
- **Investigate**: Enemies search the last known player location
- **Attack**: Enemies engage when in close range

### AI Algorithm Highlights:
- **State Machine**: Four-state behavioral system
- **Line-of-Sight Detection**: AI can see further when player is in light
- **Environmental Awareness**: AI considers light sources in decision making
- **Adaptive Behavior**: Different enemy types with unique patrol patterns

## 🎯 Game Mechanics

- **Dynamic Lighting**: Light sources create illumination zones
- **Shadow Collection**: Glowing orbs that change appearance in light
- **Physics Simulation**: Realistic gravity and collision detection
- **Progressive Difficulty**: Each level requires more shadows to collect

## 🛠️ Technical Details

- **Engine**: HTML5 Canvas with JavaScript
- **Architecture**: Object-oriented design with modular components
- **AI Implementation**: Finite State Machine with decision trees
- **Rendering**: Real-time 2D graphics with visual effects

## 🎨 Visual Features

- Neon cyberpunk aesthetic
- Dynamic lighting effects
- Pulsing shadow orbs
- Rotating shadow portals
- AI state indicators
- Smooth animations

Enjoy playing Parchai! 🎮✨
