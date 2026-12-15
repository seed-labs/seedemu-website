---
layout: manual
title: InternetMap-Geographic 3D
nav_key: visualization
permalink: "/visualization/geographic-3d/"
source_path: docs/user-manual/geographic-3d/README.md
source_url: https://github.com/seed-labs/seed-visualization/blob/main/docs/user-manual/geographic-3d/README.md
---

[User manual](/visualization/)

# InternetMap-Geographic 3D

The 3D view places the experiment on a globe. Use it to explore the geographic distribution of hosts, routers, and exchanges, and to follow connections between distant locations. Nodes on the far side of the globe may be hidden until you rotate it.

![Live Geographic 3D topology with the Overview panel](https://raw.githubusercontent.com/seed-labs/seed-visualization/main/InternetMap-Geographic/docs/assets/current-map-3d.png)

*The example has no background imagery because the imagery service was unavailable during capture.*

## Use with the emulator

Add the following code after loading your emulator and before compiling the experiment. This follows `B08_internet_map_bundle`; its sample AS, network, and IP must be replaced if your experiment uses a different topology. It assumes **emu** is your emulator, **platform** is your selected Docker platform, and **Docker** and **InternetMap** are imported from SEED Emulator.

```python
# Render first so internal interfaces and gateways are available to the bundle.
emu.render()

docker = Docker(platform=platform)

# InternetMap supplies the API and both visualization websites.
internet_map = InternetMap(emu, ".map.seed.emu")

# Required: attach the API to an emulator network so it can read experiment data
# and receive the metadata used to display it on the maps.
# Replace these values with an existing AS/network and an unused IP in your experiment.
internet_map.addInternalNetwork(
    asn="151", network_name="net0", ip_addresses=["10.151.0.16"]
)

# Host ports, in order: Topology UI, then Geographic UI.
internet_map.setPorts([8092, 8093])
docker.addContainerBundle(internet_map)

emu.compile(docker, "./output", override=True)
```

The API joins the selected emulator network; the two UIs reach it over the bundle's private Docker bridge. `addInternalNetwork()` checks that the chosen address is available, but it does not reserve it. The compiler's `SystemBundle` provides the traffic observer separately.

Unless you call `addExternalNetwork()`, the bundle uses its default private bridge (`172.30.0.0/24`); ensure that subnet does not overlap the experiment or another Docker network. The sample internal address `10.151.0.16` is specific to B08 and must be changed if it is not free on your chosen emulator network.

### Find the service ports

The two host ports are assigned by `setPorts()` in a fixed order:

```text
Topology UI:   http://localhost:8092
Geographic UI: http://localhost:8093
```

The emulator API is available to the UI containers on the private bridge at `172.30.0.10:7071`; it does not need a published host port. The traffic observer is a separate `SystemBundle` service using host networking and control port `19090`, and the Geographic UI proxies traffic requests to it. You can confirm generated service settings in **docker-compose.yml**. If Docker runs on another machine, replace `localhost` with that Docker host's address.

## Open the view

Open Geographic Home at `http://localhost:8093` (or the Docker host address and port). From the home page, choose:

- **LIVE EMULATOR TOPOLOGY 3D** to view a live experiment.
- **EMULATOR TOPOLOGY 3D** to upload and explore a saved topology.

## First walkthrough

1. [Open the live topology](/visualization/geographic-3d/live-topology/) or [upload a saved topology](/visualization/geographic-3d/upload-topology/), then wait for the node and link counts to appear.
2. Drag the globe to rotate it and use the mouse wheel to zoom.
3. Read the node-type legend in **Overview** and use [Overview and topology filters](/visualization/geographic-3d/overview-filters/) to focus on selected AS or IX groups.
4. Open **Settings**, enter a node name or address, and click **Search**. See [Search and display settings](/visualization/geographic-3d/search-display/) for search and visibility controls.
5. Enable **Hover details** and point to a node to inspect it. See [Node details and runtime actions](/visualization/geographic-3d/node-actions/) for available information and live controls.
6. Open **Traffic Replay** to observe live packets or review a saved capture. Follow [Capture and replay traffic](/visualization/geographic-3d/traffic-replay/) for the workflow matching your page.

The panel at the bottom right has **Overview**, **Settings**, and **Traffic Replay** tabs. Its minimize button creates more room for the map; click the collapsed panel to reopen it.

## Common questions

| Problem | What to try |
| --- | --- |
| No nodes appear | On a live page, refresh and ask whether the experiment is running. On an upload page, select a file and click Parse file. |
| Live data does not load | Confirm the API has an emulator-facing interface. Configure an unused address with `addInternalNetwork()` after `emu.render()`, then recompile and start the experiment. |
| A node seems to be missing | Clear AS / IX filters and enable its node type in Settings. Rotate the globe or search for the node. |
| Links disappear | Enable Network in Settings and turn off Packet path links only when you want the complete topology. |
| The background map is missing | If nodes are visible, you can still inspect them. Ask the administrator to check the imagery service. |
| Traffic controls are unavailable | Check whether you are on a live or upload page and follow the traffic guide for that workflow. |
| Traffic replay cannot reach the observer | Check that the compiler-generated `SystemBundle` traffic observer is running and that the Geographic UI can reach host port `19090`. |

For a flat overview, see [Geographic 2D](/visualization/geographic-2d/).
