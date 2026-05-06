import { Node } from "../graph/Node.js"

export const DEFAULT_START_LOCATION_ID = "corridor-1"

const LOCATION_DEFINITIONS = [
  {
    id: "corridor-1",
    name: "5층 복도1",
    floor: 5,
    panoramaPath: "resources/panoramas/floor5_corridor-1.jpg",
    x: 0,
    y: 0,
    links: ["corridor-2", "5floor_stairs-1"]
  },
  {
    id: "corridor-2",
    name: "5층 복도2",
    floor: 5,
    panoramaPath: "resources/panoramas/floor5_corridor-2.jpg",
    x: 1,
    y: -1,
    links: ["corridor-1", "5floor_stairs-1"]
  },
  {
    id: "5floor_stairs-1",
    name: "5층 계단",
    floor: 5,
    isStair: true,
    transitionTargets: {
      down: ["4floor_stairs-1"]
    },
    panoramaPath: "resources/panoramas/floor5_stairs.jpg",
    x: 0,
    y: 1,
    links: ["corridor-1", "corridor-2", "down_transition"]
  },
  {
    id: "corridor-3",
    name: "4층 복도1",
    floor: 4,
    panoramaPath: "resources/panoramas/corridor.jpg",
    x: 2,
    y: -2,
    links: ["corridor-4", "4floor_stairs-1"]
  },
  {
    id: "corridor-4",
    name: "4층 복도2",
    floor: 4,
    panoramaPath: "resources/panoramas/classroom.jpg",
    x: 3,
    y: -3,
    links: ["corridor-3", "4floor_stairs-1"]
  },
  {
    id: "4floor_stairs-1",
    name: "4층 계단",
    floor: 4,
    isStair: true,
    transitionTargets: {
      up: ["5floor_stairs-1"],
      down: []
    },
    panoramaPath: "resources/panoramas/stairs.jpg",
    x: 1,
    y: -1,
    links: ["corridor-3", "corridor-4", "up_transition"]
  },
  {
    id: "down_transition",
    name: "내려가기",
    floor: 5,
    panoramaPath: "resources/panoramas/stairs.jpg",
    x: -1,
    y: 1.5,
    links: ["4floor_stairs-1"]
  },
  {
    id: "up_transition",
    name: "올라가기",
    floor: 4,
    panoramaPath: "resources/panoramas/stairs.jpg",
    x: 1,
    y: 0,
    links: ["5floor_stairs-1"]
  }
]

export const LOCATION_DATA = LOCATION_DEFINITIONS

export function buildGraphFromLocations(graph) {
  LOCATION_DATA.forEach(({ id, panoramaPath, x, y, name, floor, isStair, transitionTargets }) => {
    graph.addNode(new Node(id, panoramaPath, x, y, name, floor, isStair, transitionTargets))
  })

  LOCATION_DATA.forEach(({ id, links }) => {
    links.forEach(targetId => graph.connect(id, targetId))
  })
}

export function getLocationButtonsHtml() {
  return LOCATION_DATA.map(
    loc => `<button data-node="${loc.id}">${loc.name}${loc.floor ? ` (${loc.floor}층)` : ""}</button>`
  ).join("")
}