---
layout: manual
title: InternetMap-Toplogy
nav_key: visualization
permalink: "/visualization/topology/"
source_path: docs/user-manual/topology/README.md
source_url: https://github.com/seed-labs/seed-visualization/blob/main/docs/user-manual/topology/README.md
---

[User manual](/visualization/)

# InternetMap-Toplogy

Topology draws your experiment as a network diagram. Use it to understand how nodes connect, examine Internet exchanges and transit networks, find endpoints, and observe traffic. Diagram positions represent a layout of connectivity rather than geographic locations.

![Example network diagram with its controls](https://raw.githubusercontent.com/seed-labs/seed-visualization/main/InternetMap-Toplogy/docs/assets/map.png)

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

Open Topology Home at `http://localhost:8092` (or the Docker host address and port). From the home page, choose:

- **MAP** to view a live experiment.
- **Upload MAP** to upload and explore a saved topology.

## First walkthrough

1. Once the experiment is running, open **MAP** to [explore the network map](/visualization/topology/network-map/). For offline work, choose **Upload MAP** to [upload a saved topology](/visualization/topology/upload-topology/); runtime actions are unavailable for uploaded nodes.
2. Wait for the diagram to load, then drag empty canvas space to pan and scroll to zoom. The [network map guide](/visualization/topology/network-map/) also explains how to expand or collapse nodes.
3. Open **Search**, enter a node name or IP address, and submit it. Use [Search and display settings](/visualization/topology/search-display/) to find matches and adjust the layout.
4. Click a matching node to inspect its details. For live nodes, see [Node actions and terminals](/visualization/topology/node-actions/) for console access and connection controls.
5. To focus on exchanges or transit networks, return to Home and choose **IX MAP** or **TRANSIT MAP**. Follow the [IX view](/visualization/topology/ix-view/) or [Transit view](/visualization/topology/transit-view/) guide to select the groups to display.
6. On a live map, open **Filter** to observe packets, **Replay** to review recorded activity, and **Log** to inspect packet records. See [Capture, replay, and packet log](/visualization/topology/traffic-replay/).
7. To inspect node and network tables, open **DASHBOARD** from Home and follow the [Dashboard guide](/visualization/topology/dashboard/).
8. If your experiment requires additional visualization tools, open **PLUGIN** from Home and follow the [Plugins guide](/visualization/topology/plugins/).

## Common questions

| Problem | What to try |
| --- | --- |
| The map is empty | Wait for the experiment to finish starting. On IX / Transit pages, check the initial display prompt and your selected groups. |
| Live data does not load | Confirm the API has an emulator-facing interface. Configure an unused address with `addInternalNetwork()` after `emu.render()`, then recompile and start the experiment. |
| A host is missing | Use MAP or expand an appropriate node; IX and Transit views initially show less detail. |
| A search finds nothing | Use a name or address from the loaded experiment and check which groups are displayed. |
| No packets appear | Check the capture filter, real traffic, and the availability of capture in your lab. |
| Console or runtime actions are absent | Uploaded topologies have no runtime controls; live controls also depend on the lab configuration. |
| A Dashboard toolbar button does nothing | Several actions in that page are placeholders; see the Dashboard guide for supported tasks. |

For spatial views, use [Geographic 2D](/visualization/geographic-2d/) or [Geographic 3D](/visualization/geographic-3d/).
