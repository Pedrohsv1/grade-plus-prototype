import { createAgent, registerTools } from "@ui-sdk/react/agent"

const agent = createAgent()

Object.assign(window, { agent })

const unregister = registerTools(agent, {
  allow: (step) => (step.confirm ? window.confirm(step.confirm) : true),
})

if (import.meta.hot) {
  import.meta.hot.dispose(unregister)
}

export { agent }
