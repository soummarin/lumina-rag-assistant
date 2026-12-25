# Reinforcement Learning

Reinforcement Learning (RL) is a paradigm of machine learning where an "agent" learns to make decisions by performing actions within an "environment" to maximize cumulative "reward."

## The RL Framework
1. **Agent:** The learner or decision-maker.
2. **Environment:** Everything the agent interacts with.
3. **State ($S$):** The current situation returned by the environment.
4. **Action ($A$):** The choices available to the agent.
5. **Reward ($R$):** Immediate feedback from the environment evaluating the agent's action.

## How It Learns
Unlike supervised learning, the agent is not told which actions to take. Instead, it must discover which actions yield the highest reward by trying them out. This creates a fundamental trade-off between **exploration** (trying new actions to find better strategies) and **exploitation** (using known actions that yield high rewards).

## Applications
Reinforcement Learning has achieved remarkable successes in environments that can be heavily simulated, allowing the agent to play millions of scenarios:
- **Game Playing:** Systems like AlphaGo defeating human world champions at the game of Go.
- **Robotics:** Training robots to navigate physical spaces, grasp objects, or walk.
- **Resource Management:** Optimizing server cooling or traffic light control systems.
