import { getLocationButtonsHtml } from "../data/locations.js"

export class NavigationUI {
  constructor(system) {
    this.system = system
    this.panel = document.getElementById("ui-panel")

    this.panel.innerHTML = `
      <div id="ui-floor-label" style="margin-bottom:8px;color:#fff;font-size:14px;font-weight:600"></div>
      <div id="ui-location-buttons">${getLocationButtonsHtml()}</div>
      <div id="ui-stair-actions" style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap"></div>
    `

    this.panel.addEventListener("click", e => {
      const nodeId = e.target.dataset.node || e.target.dataset.target
      if (nodeId) this.system.switchPanorama(nodeId)
    })
  }

  update() {
    this.updateFloorLabel()
    this.updateLocationButtons()
    this.updateStairActions()
  }

  updateFloorLabel() {
    const label = this.panel.querySelector("#ui-floor-label")
    if (!label || !this.system.activeNode) return

    label.textContent = this.system.activeNode.floor
      ? `현재 층: ${this.system.activeNode.floor}층`
      : "현재 위치"
  }

  updateLocationButtons() {
    const buttonsContainer = this.panel.querySelector("#ui-location-buttons")
    if (buttonsContainer) buttonsContainer.innerHTML = ""
  }

  updateStairActions() {
    const actions = this.panel.querySelector("#ui-stair-actions")
    if (actions) actions.innerHTML = ""
  }
}