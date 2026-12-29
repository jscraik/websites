// Patch the clock before the panel and the guide's interactive components load.
import "@aiforui/lapse/install"
import { mountLapse } from "@aiforui/lapse/panel"
import "./clearance.css"

mountLapse({ position: "bottom-left" })
