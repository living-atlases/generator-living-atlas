<a name="v1.10.0"></a>

## v1.10.0 - 2026-12-10

- **Node.js 22.18 or later is required.** On an older Node.js the generator stops and says which version it found; 1.9.18 is the last release that runs on Node.js 20. The LA Toolkit image ships Node.js 22 since 1.8.0.
- fix(deps): yeoman-generator 10 and minimatch 11, for the security advisories in simple-git (critical), cross-spawn and brace-expansion that yeoman-generator 7 pulled in. The inventories it writes do not change.
- fix(deps): the lockfile takes every fix of `npm audit` that needs no major version.

<a name="v1.9.18"></a>

## v1.9.18 - 2026-12-10

- feat(inventory): a portal that enables biocollect after its first run gets the `biocollect_client_id` and `ecodata_client_id` OIDC clients in its local passwords file. Client ids were only generated together with a new passwords file, so a portal that turned biocollect on later had none and CAS could not register them. `ecodata_base_url` is now also set next to `biocollect_base_url`, outside the `[ecodata:vars]` group.

<a name="v1.9.17"></a>

## v1.9.17 - 2026-11-13

- fix(branding): a vite branding keeps its `npm run build:bs5` when the generator bakes `BASE_BRANDING_URL` into the build scripts. The generator rewrote the build script to the two vite passes only, dropping base-branding's trailing `npm run build:bs5`, so the Bootstrap 5 templates (`<branding>/bs5/*.mustache`) were never produced in docker deploys and every ala-bootstrap5 app pointed at that branding rendered with no CSS. The same URL is now baked into `build:bs5` too.
- fix(inventory): `[alerts-service:vars]` runs alerts 5.2.5 and later on java 17. It hardcoded `use_openjdk17 = false` and left java 11 open ended, so a portal pinning alerts 5.2.5 or newer got a java 11 VM and the service died at startup with `UnsupportedClassVersionError`. The toolkit has said `alerts >= 5.2.5` needs java 17 since 2026-11-06 and lints projects against it: of the eighteen services with a java 17 rule, alerts was the only one whose block ignored it.

<a name="v1.9.16"></a>

## v1.9.16 - 2026-10-28

- fix(inventory): `[spatial:vars]` sets `lists_ui_url` to the same value as `lists_url`. The spatial hub writes each "view this list" link with `lists.urlUi`, which falls back to `lists.ala.org.au` when it is not set, so the list picker of every portal sent its users to ALA with druids that only exist in the portal's own list service. ALA keeps the UI and the web service of its lists on different hosts, hence the separate variable; a portal that does too can now set it on its own.
- fix(inventory): the example searches of the alerts page point at the portal, not at ALA. `occurrence_searchUrl`, `regions_searchUrl`, `speciesPages_searchUrl` and `collection_searchUrl` were hardcoded to `biocache`/`regions`/`bie`/`collections.ala.org.au`, with Australian examples, so the alerts page of every portal linked its users to ALA.

<a name="v1.9.15"></a>

## v1.9.15 - 2026-10-28

- fix(inventory): `[bie-hub:vars]` sets `specieslist_service_url` to the lists base URL, without `/ws`. ala-install reads that variable in bie-index, which wants the `/ws` of the global value, and in bie-hub, which appends `/ws/species/<guid>` itself: with the global value bie-hub asked for `/ws/ws/species/<guid>`, got a 404 and showed species pages without their lists. bie-index is unchanged.
- ci: Node 20 is out of the test matrix (end of life, no fix for CVE-2026-111497 in its bundled brotli). Node 22 stays.

<a name="v1.9.14"></a>

## v1.9.14 - 2026-10-14

- feat(inventory): `docker_stage=<stage>` in the vars of each docker-compose host that the toolkit marks `production` or `staging` (`LA_docker_stage_by_host`). la-docker-compose uses it to give each stage its own datastores. Inventories without staging hosts are unchanged.

<a name="v1.9.13"></a>

## v1.9.13 - 2026-10-01

- fix(passwords): `geoserver_password` in `<pkg>-local-passwords.ini` is only commented out when that file is created, no longer on every run. Re-commenting it on each regeneration dropped a hand-set GeoServer password and left the inventory default (`geoserver`) in force.

<a name="unreleased"></a>

<a name="v1.9.12"></a>

## v1.9.12 - 2026-09-28

- fix(inventory): `LA_etc_hosts` never overrides a name the docker host already resolves. Each compose host's `docker_extra_hosts` was the toolkit's per-host list plus every line of `LA_etc_hosts`. On a portal half migrated from VMs to docker-compose, `LA_etc_hosts` still names the VMs for services the docker stack now runs, so those names came back after the toolkit had left them out (its "local wins" rule), and docker keeps the first `/etc/hosts` line for a name: on gbif.es every container sent `registros-ws.gbif.es` to an old frontend VM, and Gatus measured it instead of the cluster. An `LA_etc_hosts` entry now yields when its name is one of the host's own vhosts or is already mapped per host.

<a name="v1.9.11"></a>

## v1.9.11 - 2026-09-22

- fix(inventory): render bie-hub's languageCodesUrl and blacklist at the container path. A hub's `bie-hub-config.yml` pointed `languageCodesUrl` and `external.blacklist` at `/data/<pkg>-bie-hub/config/...` (the HOST dir), but the container always mounts `/data/ala-bie-hub` regardless of the hub's name, so bie-hub got a `FileNotFoundException` on `languages.json` and crash-looped (la-docker-compose build #402, right after the v1.9.10 cert fix let nginx come up healthy). Needs ala-install#97a29942 (`bie_hub_language_codes_url` / `bie_hub_blacklist_url`, following the same pattern as `biocache_grouped_facets_url`); this release emits both, pointed at the container path, for every hub.

<a name="v1.9.10"></a>

## v1.9.10 - 2026-09-22

- fix(inventory): let a hub's domain auto-detect win over a stale stored cert flag. `data-hub-inventory.ini` and `quick-start-inventory.ini` let an explicitly stored `LA_variable_use_la_site_certs: false` defeat the `l-a.site` domain auto-detect, so a hub whose la-toolkit config still carries that stale per-hub default (not a deliberate choice: nobody wants nginx serving `ssl-cert-snakeoil` on a public `*.l-a.site` vhost) got no certificate at all and crash-looped (la-docker-compose build #401, all 3 hosts). A hub shares the same nginx/cert setup as the portal it belongs to, so the domain auto-detect now wins over a stored `false`; an explicit `true`, or a `false` under a domain the auto-detect does not recognise, are unaffected.

<a name="v1.9.9"></a>

## v1.9.9 - 2026-09-21

- feat(inventory): render data hubs on docker compose. A hub is a second set of front-ends inside the portal's compose stack, but the compose run never learned about it: the hub inventories were declared and never loaded, and `la_hubs` was never emitted, so a compose deploy rendered no hub at all (the CI showed `hubs: []` on every host). The portal inventory now lists the hubs to render once in `[docker_compose:vars]` (`la_hubs`); each hub inherits the portal's docker facts, so it uses container paths and gets its own container name, vhost appname and service aliases; a hub only wires the services it uses (a records-only hub no longer advertises species and regions); a localhost-mode twin of every hub inventory is written for `--docker-local`; the portal's compose run loads the hub inventories. The machine-level pre/post-deploy playbooks are no longer duplicated per hub, and `LA_is_hub` is read as a boolean. VM deployments are unchanged.

<a name="v1.9.8"></a>

## v1.9.8 - 2026-09-04

- feat(inventory): emit `carto_api_key` in `[all:vars]`. CARTO basemaps now require an API key, so the tiles bie-hub and biocache-hub ship with come back stamped "API KEY REQUIRED". ala-install grew an optional `carto_api_key` that both roles read (AtlasOfLivingAustralia/ala-install#1008); this registers it as a toolkit variable (`LA_variable_carto_api_key`) and writes it once for both services. Emitted empty when unset, which leaves the ala-install role default in charge. Setting `default_map_url` / `map_mininal_url` to a full URL still overrides everything, so inventories that already append the key by hand are unaffected.

- fix(inventory): fall back to container tags that exist. `biocollect`, `ecodata` and `dashboard` are not in the toolkit block, so for those three the entry in `fallbackVersions` is the effective version: it goes straight into `livingatlases/<svc>:<version>` in the generated compose file. They still carried the 2022 defaults 5.2.6 / 3.3.1 / 2.2, none of which was ever published as an image, so enabling any of them in a docker deploy failed on the pull. Of the 24 entries in the list, 17 name a tag that does not exist in the registry; the rest stay hidden because la-toolkit pins them, and some carry deliberate constraints (`biocache_service` 2.7.1 is tied to tomcat8/9), so only the three that actually reach a file are touched. `namematching_service` is left alone: the registry publishes only `latest` for it.

- fix(inventory): assign each `*_version` once, not twice with the last one winning. The fallback defaults block was emitted unconditionally, right before the block with the versions the toolkit selected, so every pinned service got two assignments and the right one won only by an accident of ini parsers keeping the last occurrence. It also kept stale defaults alive in the file and made the deployed version impossible to read off the inventory. The fallback is now skipped for anything the toolkit pinned. Behaviour is unchanged: the winner is the same, it is just the only line now. Reported by Michael Mattern (NLPHH-Atlas, la-toolkit 1.7.0). Closes #45

- fix(ansiblew): stop emitting a play for a playbook that does not exist. `docker_compose` carried `playbook: 'docker-compose'`, so ansiblew appended `<ala-install>/ansible/docker-compose.yml` per service in use. That file does not exist in the fork, so every CLI run on a compose portal died with "the playbook ... could not be found" before doing anything. The compose leg already has its playbook via `--ladocker`, which covers every docker service, so `docker_compose` needs no per-service play: `playbook: null`, and it drops out of the usage line. CLI only, the UI was never affected. Reported by Michael Mattern (NLPHH-Atlas, la-toolkit 1.7.0). Closes #44

<a name="v1.9.7"></a>

## v1.9.7 - 2026-08-05

- fix(inventory): point `ala_sensitive_data_service_namematching_source` at the **lucene-8** backbone build instead of the lucene-6 one. The lucene-6 artifact is for the pipelines' `ala-name-matching` library (`custom_namematching_url` / `nameindex_datestamp`); the sensitive-data-service links Lucene 8 and only opens index formats 7-9, so it crash-looped at boot with `RuntimeException: Unable to initialise searcher: Format version is not supported (.../cb/segments_3): 6 (needs to be between 7 and 9)` — an `IndexFormatTooOldException` out of `ALANameSearcher`. It now uses the same artifact and sha1 as `ala_namemaching_service_source`, which the namematching-service already reads.

<a name="v1.9.6"></a>

## v1.9.6 - 2026-08-05

- fix(inventory): raise `solr_num_of_partitions` from 3 to 10 (it carried a bare `# FIXME`). `IndexRecordToSolrPipeline` salts the `latitude_longitude` join key across that many buckets, the pipeline's only defence against a coordinate shared by very many records, and it computes the bucket as `nextInt(numOfPartitions - 1)` — so the value must stay >= 2 or the solr stage dies with "IllegalArgumentException: bound must be positive", and the effective bucket count is one less than configured. `include_sampling` follows `LA_use_spatial`, so every portal with spatial enabled runs that path. Size it against the hottest coordinate rather than the dataset: `solr_num_of_partitions >= (records on the most common coordinate) / 20000`. 10 matches `la-pipelines-emr.yaml` and covers about 180k records on one coordinate. Fixed upstream in https://github.com/AtlasOfLivingAustralia/pipelines/pull/17

<a name="v1.9.5"></a>

## v1.9.5 - 2026-08-04

- fix(inventory): pin `doi_service_version` (4.1.0) and `sds_version` (1.7.1) to published container image tags. The previous defaults (doi 1.1.5, sds 1.6.2) have no image on `livingatlases/doi-service` / `livingatlases/sds-webapp2` (only 3.0.2/4.0.0/4.1.0 and 1.6.4/1.7.0/1.7.1 exist), so `docker compose pull` failed the deploy. doi 4.x runs against a dedicated ES7 sidecar in la-docker-compose because grails-elasticsearch uses the ES transport client, removed in ES 8.x.

<a name="v1.9.4"></a>

## v1.9.4 - 2026-07-29

- fix(inventory): never emit a `[x:vars]` section for a group that is not declared. Ansible's ini plugin rejects such a section ("Section [x:vars] not valid for undefined group") and, because it populates the inventory as it reads it, silently DROPS everything from that line to the end of the file — plus any inventory loaded afterwards that referenced a group declared in the lost tail. It is only a WARNING, so the deploy runs on a half-read inventory. gbif-es was losing 49 sections of its generated inventory (every solrcloud, zookeeper and pipelines host's vars) and 10 more of its local-extras. Two sources fixed: the per-host docker section (`nginx_docker_internal_aliases`/`docker_extra_hosts`) named itself after the physical host, but a group by that name only exists for hosts running SEVERAL services (`<host>_group`) — hosts with a single service now get their one-host group declared too; and `[docker_compose:vars]`/`[docker_compose_hosts:vars]`, emitted whenever docker-compose is enabled while the groups themselves were only emitted once a machine had been assigned to them.
- fix(inventory): declare the hub groups (`biocache-hub-<hub>`, `branding-<hub>`, `bie-hub-<hub>`, `regions-<hub>`, `hub-<hub>`) empty in the portal inventory. A hub deploy loads the portal inventory, its own and the PORTAL's local-extras, so that shared file is where hub vars live by design — but the portal's own deploy loads only its inventory and that local-extras, where those `:vars` sections then pointed at undeclared groups and truncated the file. The hosts still come from each hub's own inventory; for the portal deploy the vars apply to nobody.

<a name="v1.9.3"></a>

## v1.9.3 - 2026-07-28

- fix(branding): make `app/js/settings.js` Brunch-compatible. Brunch brandings `require()` settings.js as CommonJS from `brunch-config.js`, but the Vite settings template writes `export default {` (ESM), so the Brunch build failed with `Failed to load Brunch config file. SyntaxError: Unexpected token 'export'`. For Brunch brandings the generator now rewrites `export default {` → `module.exports = {`.
- fix(perf/stats): enable SSH pipelining in the generated `ansiblew` via `ANSIBLE_PIPELINING`/`ANSIBLE_SSH_ARGS` env vars instead of `ANSIBLE_CONFIG`. Pointing `ANSIBLE_CONFIG` at la-docker-compose's cfg (v1.9.1/v1.9.2) REPLACED the toolkit's `~/.ansible.cfg` and dropped its `callback_plugins`, which writes the results JSON the toolkit parses for its deploy stats — so the stats donut showed all zeros. Env vars layer on top of `~/.ansible.cfg`, keeping both pipelining (fast deploys) and the results/stats callback.

<a name="v1.9.2"></a>

## v1.9.2 - 2026-07-28

- fix(branding): don't let an invalid branding `package.json` abort the whole `yo` replay. v1.9.1 read it with `readJSON`, which throws on invalid JSON; a branding left broken by an earlier run (e.g. the old trailing-comma bug) crashed `yo living-atlas --replay --force` before `ansiblew` and every later file was written — so the deploy's regenerate step silently produced nothing and the project stayed stale (old `ansiblew` without `ANSIBLE_CONFIG`, still-broken `package.json`, no SSH pipelining → slow deploys). The read is now wrapped in try/catch and the baking is skipped with a warning.

<a name="v1.9.1"></a>

## v1.9.1 - 2026-07-28

- fix(branding): stop corrupting the branding `package.json`. The `"build"` script was rewritten by line replacement, appending a trailing comma and hardcoding a `vite build` command. When `"build"` was the last key in `"scripts"` (e.g. the gbif-es brunch branding) the trailing comma produced invalid JSON, so the branding Docker build failed at `yarn install` (`SyntaxError: Unexpected token } in package.json`). It also forced a Vite build onto Brunch brandings that have no Vite. The `package.json` is now edited structurally (JSON read/write) and the build script is only rewritten for Vite brandings; Brunch brandings keep `brunch build --production` and bake `BASE_BRANDING_URL` via `app/js/settings.js`.
- fix(perf): load la-docker-compose's `playbooks/ansible.cfg` (SSH pipelining, ControlPersist, fact caching) from the generated `ansiblew`. The docker leg runs `ansible-playbook` from the inventory dir, so that cfg was never auto-loaded and every task paid a full SSH round-trip (`nginx_vhost` alone is ~1360 tasks → multi-hour deploys). `ansiblew` now points `ANSIBLE_CONFIG` at it when `--ladocker` is used; the explicit `ANSIBLE_ROLES_PATH` still overrides its relative `roles_path`.
- chore(deps): `npm audit fix` (non-breaking) — resolves 2 advisories.

<a name="v1.9.0"></a>

## v1.9.0 - 2026-07-24

- feat(quick-start): migrate the default taxonomic backbone from the legacy GBIF Backbone Taxonomy to the Catalogue of Life eXtended Release (COL XR). GBIF has switched its default taxonomy from the legacy GBIF Backbone Taxonomy (UUID `d7dddbf4-2cf0-4f39-9b2a-bb099caae36c`, integer taxonKeys) — frozen since 2023 and never to be updated again — to COL XR (UUID `7ddf754f-d193-4cc9-b351-99906754a03b`, alphanumeric IDs such as `Q2M4`). This bumps the nameindex/namematching defaults to the 2026-07-23 build: `custom_namematching_url`, `ala_namemaching_service_source` and `ala_sensitive_data_service_namematching_source` (lucene 6/8 `.tgz`) plus their sha1 checksums, and `custom_name_sources` (`gbif-backbone` entry — name kept for compatibility, data now COL XR). Ref: GBIF data blog, "How to migrate from the legacy GBIF Backbone to COL XR".

<a name="v1.8.34"></a>

## v1.8.34 - 2026-07-19

- fix(ansiblew): resolve the la-docker-compose roles for the docker leg. When `--ladocker` is set, `playbooks/site.yml` imports roles (`docker`, `la-compose`, …) that live in the la-docker-compose repo — its ala-install submodule (`ala-install/ansible/roles`) plus its own `roles/` — not in the standalone `ala-install` checkout, so `ansible-playbook` failed with `the role 'docker' was not found` (only `<playbook_dir>/roles` and the galaxy defaults were searched). Prefix the invocation with `env ANSIBLE_ROLES_PATH=<ladocker>/ala-install/ansible/roles:<ladocker>/roles:<alainstall>/ansible/roles`, mirroring the la-docker-compose Jenkinsfile's `export ANSIBLE_ROLES_PATH`, so `ansiblew` stays self-contained on the command line (no caller has to export anything). The standalone ala-install roles are kept last for the VM playbooks of a hybrid single run.

<a name="v1.8.33"></a>

## v1.8.33 - 2026-07-14

- feat(ansiblew): support hybrid portals (VM services + docker-compose cluster) in a single run. `--ladocker` now always appends the la-docker-compose `playbooks/site.yml` (the docker leg) and, additionally, the ala-install playbooks of the services passed as positional args (the VM leg) — all concatenated in the same `ansible-playbook` invocation, so one log/JSON result per deploy. `--ladocker ... all` keeps the pure-compose behavior (`site.yml` alone, no per-service playbooks); positional services without `--ladocker` keep the pure-VM behavior. la-toolkit computes the split (VM services as args, docker granularity via `skip_services` extra var).

<a name="v1.8.32"></a>

## v1.8.32 - 2026-07-09

- fix(inventories): move the machine-global nginx `http{}` settings (`nginx_other_log_formats` — the `postdata` `log_format` — and `nginx_server_names_hash_bucket_size`) from the `[logger-service:vars]` / `[biocache-service-clusterdb:vars]` groups to `[all:vars]`. `nginx.conf` is a single file per VM shared by every co-located service; with the host-service aliases (#10) each service alias is a distinct Ansible host with its own vars, so when e.g. `image-service` redeploys nginx it rewrites `nginx.conf` using only its own vars and drops the format defined by `logger`, making `nginx -t` fail validating the logger vhost (`unknown log format "postdata"`). Seen in `ala-install-deploy-tests` #1402 once the machine-identity fix (v1.8.31) let the deploy get far enough to reach the nginx step. These settings are placed before the `docker_swarm` `:vars` block so they stay under `[all:vars]` in swarm mode too. The `nginx` cache/rate-limit settings stay in the biocache group (disabled by default, so they emit no `http{}` directives) with a note to promote them the same way if enabled. New `__tests__/nginx-machine-global.js` asserts the placement. This restores the pre-alias behaviour, where the single inventory merged co-located services' group_vars into one host.

<a name="v1.8.31"></a>

## v1.8.31 - 2026-07-09

- fix(inventories): make the machine identity explicit — `[la_pre_deploy_hosts]` now lists the *bare* physical hostname of every server (not the first service alias). A VM whose services are all aliased (`<server>.<service>`) had no bare entry in the inventory, so bootstrap flows that target VM names (e.g. `ansible-playbook --limit <vm1>,<vm2>` as `ala-install-test` does to create the ansible user) silently skipped it and every later play failed with `UNREACHABLE` (seen in `ala-install-deploy-tests`: test-2 never got the ubuntu user). Bare names carry no service group_vars: service identity stays in the aliases (design: bare name = machine, alias = service).
- fix(post-deploy): dedupe post-deploy by machine, like pre-deploy in v1.8.30. The `Post-deploy tasks` play (`hosts: all`, installs swaks) and the postfix play (4 service groups that usually share VMs) ran once per alias of the same machine in parallel → same apt/dpkg lock races. Now they target `la_pre_deploy_hosts` and a new deduplicated `[la_postfix_hosts]` group (one machine per physical server hosting biocache-hub/cas-servers/alerts-service/doi-service).
- fix(inventories): emit the spatial service groups (`[geoserver]`, `[geonetwork]`, `[spatial-hub]`, `[spatial-service]`) through the standard alias machinery (`<host>.spatial` when the host runs several services, `localhost` in the local docker inventory) and drop the duplicated bare-hostname re-declaration of those groups (plus `[spatial]`) further down the template, which registered the physical machine as an extra inventory host and leaked spatial group_vars onto it.
- fix(pre-deploy): the spark pre-deploy play now targets `cluster_master, cluster_nodes` (one bare machine per VM) instead of `spark`, whose members (service aliases) plus children (bare names) made the play edit `/etc/security/limits.conf` twice in parallel on the same machine.
- fix(tests): the jest suites never ran (ESM repo without `--experimental-vm-modules`; `jest` also picked the branding fixtures under `__tests__/la-for-dev` as suites, and `PromptHostnameFor.filter` crashed on undefined answers). Run jest with the VM-modules flag and a scoped `testMatch`, guard the filter, and fix the suites (paths under `<pkg>-inventories/`, `[localhost_group]`). New assertions: every physical server appears bare in `[la_pre_deploy_hosts]`, spatial groups use the alias, `[la_postfix_hosts]` is deduplicated, and a race guard that parses the generated inventories asserting no service group registers the same machine twice. Added a 3-VM regression test (`__tests__/verify-3vm.js`) reproducing the `ala-install-deploy-tests` topology (services spread across vm1/vm2/vm3) that asserts all three bare VM names land in `[la_pre_deploy_hosts]` — the exact case where a fully-aliased VM used to be skipped.
- feat(generator): warn at generation time if a service group ends up referencing the same physical machine more than once (`index.js`), the only configuration that would reintroduce parallel apt/dpkg runs on one VM (issue #10).

<a name="v1.8.30"></a>

## v1.8.30 - 2026-07-08

- fix(pre-deploy): run machine-level pre-deploy tasks once per physical host to end the apt/dpkg lock races. When several services share a VM the inventory addresses them as separate host aliases (`<server>.<service>`), and the `Pre-install python` and `Pre-deploy tasks` plays ran with `hosts: all`, so Ansible executed apt/debconf on every alias of the same machine in parallel — colliding on `/var/lib/apt/lists/lock`, `/var/lib/dpkg/lock-frontend` and `/var/cache/debconf/config.dat`. Emit a new `[la_pre_deploy_hosts]` inventory group with one representative host per physical server and point those two plays at it, so per-machine setup runs once per VM. This supersedes the per-task `lock_timeout`/retries added in v1.8.29, which could not cover `apt update`'s lists-lock nor the `raw` python bootstrap.

<a name="v1.8.29"></a>

## v1.8.29 - 2026-07-08

- fix(pre-deploy): make the `pre_deploy` apt/debconf tasks resilient to dpkg/debconf lock contention. When several service aliases map to the same physical host (inventory host-alias pattern `<server>.<service>`), Ansible runs the `pre_deploy` role on each alias in parallel, so `apt` and the `configure byobu` debconf task collided on `/var/lib/dpkg/lock-frontend` and `/var/cache/debconf/config.dat` (`Could not get lock ...`, `config.dat is locked by another process`), intermittently failing the `ala-install-deploy-tests` VM job. Add `lock_timeout: 300` to the three apt tasks so apt waits for the dpkg lock instead of failing, and `register`/`until`/`retries`/`delay` to the byobu debconf task so it retries until the debconf lock is free.

<a name="v1.8.28"></a>

## v1.8.28 - 2026-07-02

- feat(airflow): co-located Airflow service with auto-generated admin password.

<a name="v1.8.27"></a>

## v1.8.27 - 2026-07-02

- fix(quick-start): set the OIDC login scope for the ala-auth apps. The role templates default `security.oidc.scope` to just `openid`, which does NOT release the `role`/`authority` claims (CAS `OidcProfileScopeToAttributesFilter` needs the `ala`/`roles` scopes present in the request), so OIDC apps saw no roles (e.g. collectory "ROLE_ADMIN is required"). Now emit `scope = openid profile email ala roles` (CAS scheme; matches ALA prod non-cognito, whose `security_oidc_scope`/`cas_security_oidc_scope` use the same value) when `LA_use_CAS`.
- fix(quick-start): align `*_webservice_jwt_scopes` to ALA prod (non-cognito). collectory/lists/alerts/ala_bie were using the cognito values (`ala/internal`, `ala/attrs`); ALA CAS prod uses `users/read` (and `users/read ala ala/internal` for bie_index). CAS only granted the registered subset so it was harmless, but this now matches prod. biocache/ala_hub already matched.

<a name="v1.8.26"></a>

## v1.8.26 - 2026-07-02

- fix(quick-start): force `userdetails` to OIDC (never CAS protocol). v1.8.25 made the OIDC infrastructure unconditional but left `userdetails_use_cas`/`userdetails_use_oidc` tied to `LA_variable_oidc_use`; when that flag is false, `userdetails` alone stayed on the CAS protocol, whose ticket validation releases no `userid`/`role` attributes (ALA releases them via OIDC scopes, not `allowedAttributes`), so ala-auth-plugin `CasAuthService.getUserId()` returned null and recursed into `getUserForEmailAddress()` → StackOverflow on `/userdetails/myprofile`, and the admin lost `ROLE_ADMIN`. Now `userdetails` is forced to OIDC (gated only on `LA_use_CAS`), mirroring the unconditional OIDC infra flags.

<a name="v1.8.25"></a>

## v1.8.25 - 2026-06-26

- fix(quick-start): enable OIDC infrastructure unconditionally (`security_oidc_enabled` / `oidc_enabled` = true), decoupled from `LA_variable_oidc_use`. v1.8.24 only changed the `else` default, which never fired because replay answers (`.yo-rc.json`) *define* `LA_variable_oidc_use=false`, so the `if`-branch kept rendering `security_oidc_enabled=false` and the Spring-Boot hubs (bie-hub 4.1.x, biocache-hub 8.1.x) still crashed on the missing `org.pac4j.core.config.Config` bean. OIDC client creds + discoveryUri are already rendered, so this just activates them; CAS login flow is unaffected (`security_cas_enabled` stays driven by the flag).

<a name="v1.8.24"></a>

## v1.8.24 - 2026-06-26

- fix(quick-start): default OIDC enabled so the Spring-Boot hubs (bie-hub, biocache-hub) register the pac4j `Config` bean and boot instead of crashing with "No qualifying bean of type org.pac4j.core.config.Config"; CAS stays enabled (security_cas_enabled). Matches the documented lademo-local-extras workaround.

<a name="v1.8.23"></a>

## v1.8.23 - 2026-06-05

- feat(docker-compose): derive container extra_hosts from LA_etc_hosts so cross-host cluster names resolve to literal IPs inside containers (fixes "invalid IP address in add-host").

<a name="v1.8.22"></a>

## v1.8.22 - 2026-06-01

- feat(ssl): auto-detect use_la_site_certs from LA_domain (l-a.site and subdomains -> demo wildcard certs), scoped to docker-compose; explicit override always wins. SSL block aligned to the effective value in quick-start and data-hub inventories.

<a name="v1.8.21"></a>

## v1.8.21 - 2026-05-30

- feat(branding): add branding-as-home mode and bake correct BASE_BRANDING_URL

<a name="v1.8.20"></a>

## v1.8.20 - 2026-05-26

- Update gitignore
- Update dependencies
- Simplify the ansiblew for docker compose
- Use localhost instead of 127.0.0.1

<a name="v1.8.19"></a>

## v1.8.19 - 2026-05-18

- fix(branding): use ESM export default in settings.js template (module.exports breaks Vite with "type":"module")
- fix(branding): add missing analytics.googleId field required by vite.config.js

<a name="v1.8.18"></a>

## v1.8.18 - 2026-05-04

- feat(ansiblew): add --ladocker and --docker-local flags for la-docker-compose support
- Generate dev inventories for docker-compose deployments
- fix(inventory): revert physical hosts from server_group to fix apt lock in VM deployments
- Remove agent config generated by caliber

<a name="v1.8.17"></a>

## v1.8.17 - 2026-04-17

- Fix: Revert to 1.8.11 inventory structure - remove physical hosts from all groups to prevent apt lock collisions. Physical hosts now only appear in service-specific groups, never in [all] or [server_group]. This reverts commits 897fb50 and f4631de. Note: docker-compose deployments may need variable inheritance adjustments.

<a name="v1.8.16"></a>

## v1.8.16 - 2026-04-17

- Fix: Move physical hosts from [all] to [physical_hosts] group to prevent apt lock collisions during parallel Ansible execution on VM deployments

<a name="v1.8.15"></a>

## v1.8.15 - 2026-04-13

- Fix: Add physical hosts to [all] group for --limit compatibility

<a name="v1.8.14"></a>

## v1.8.14 - 2026-03-31

- Update dev dependencies (eslint 10, prettier 3, eslint-plugin-prettier 5)
- Add eslint flat config (eslint.config.js)
- Fix npm publish via GitHub Actions OIDC

<a name="v1.8.13"></a>

## v1.8.13 - 2026-03-31

- Update dependencies
- Add blacklist_file with relative path to portal in data-hub inventory template

<a name="v1.8.12"></a>

## v1.8.12 - 2026-02-24

- Better docker compose support
- Redefine compose group vars

<a name="v1.8.11"></a>

## v1.8.11 - 2026-02-17

- Move gatus and portainer to their groups
- Disable nginx optimization for spatial. i18n package to all:vars
- Added ansible check mode

<a name="v1.8.10"></a>

## v1.8.10 - 2026-02-15

- docker_default_user unified

<a name="v1.8.9"></a>

## v1.8.9 - 2026-02-15

- Define deployment_type in all:vars

<a name="v1.8.8"></a>

## v1.8.8 - 2026-02-12

- Update image service and pipelines versions

<a name="v1.8.7"></a>

## v1.8.7 - 2026-02-11

- Use test l-a.site ssl certs if requested

<a name="v1.8.6"></a>

## v1.8.6 - 2026-02-10

- Correct deployment_type

<a name="v1.8.5"></a>

## v1.8.5 - 2026-02-10

- Set docker_registry

<a name="v1.8.4"></a>

## v1.8.4 - 2026-02-09

- Use /data for docker too

<a name="v1.8.3"></a>

## v1.8.3 - 2026-02-07

- Improvements in docker-compose deployment: data directory config, extra hosts support, and optional configuration
- Moved branding variables to `[all:vars]` section for better accessibility
- Added `branding_build_source` variable (git/local) to quick-start inventory
- Added `nginx_vhost_fast_mode` variable to inventory file
- Updated README with new test options

<a name="v1.8.2"></a>

## v1.8.2 - 2026-01-30

- Improvements in docker-compose

<a name="v1.8.1"></a>

## v1.8.1 - 2026-01-28

- Initial support for docker compose

<a name="v1.8.0"></a>

## v1.8.0 - 2026-01-27

- Host-service aliases to avoid variable collisions. Fix for #10

<a name="v1.7.8"></a>

## v1.7.8 - 2025-11-04

- Set db_create=update in species list

<a name="v1.7.7"></a>

## v1.7.7 - 2025-11-04

- Fix for missing zookeeper_version variable

<a name="v1.7.6"></a>

## v1.7.6 - 2025-11-03

- Adapt java 8/11/17 versions depending of ALA new releases

<a name="v1.7.5"></a>

## v1.7.5 - 2025-10-30

- Correct postgis version
- Update nameindex dict for ansible 12

<a name="v1.7.4"></a>

## v1.7.4 - 2025-10-10

- Refactor execCmd function allowing to Crtl-C the command again
- Several fixes for ansible 12

<a name="v1.7.3"></a>

## v1.7.3 - 2025-10-09

- If biocache store is not in use, don't use biocache-cli

<a name="v1.7.2"></a>

## v1.7.2 - 2025-10-09

- If biocache store is not in use, don't use nameindexer

<a name="v1.7.1"></a>

## v1.7.1 - 2025-07-21

- Use new generic solr playbook

<a name="v1.7.0"></a>

## v1.7.0 - 2025-07-11

- Update deps and generator as a ESM module to use with latest yeoman-generator
- Set default values for some variables defined by the LA Toolkit but not defined in the command line

<a name="v1.6.22"></a>

## v1.6.22 - 2025-06-18

- Update deploy script for different build systems for backward compatibility

<a name="v1.6.21"></a>

## v1.6.21 - 2025-06-18

- Migrate deploy script to use vite instead of brunch

<a name="v1.6.20"></a>

## v1.6.20 - 2025-06-10

- Hot fix: Use netcat-openbsd in ubuntu 24.04 for monitoring

<a name="v1.6.19"></a>

## v1.6.19 - 2025-04-03

- Update profile service URL in quick-start inventory
- Update JDK version conditions in inventory file for SDS

<a name="v1.6.18"></a>

## v1.6.18 - 2025-04-03

- Added index_admin_url (thanks @StarBrand)
- Update ausTraits_definitions_url to new URL
- New bie variables comparing to ALA ones

<a name="v1.6.17"></a>

## v1.6.17 - 2025-02-14

- Let pick the mongodb_version in ala-install

<a name="v1.6.16"></a>

## v1.6.16 - 2025-02-14

- Fix typo in mongo version selection

<a name="v1.6.15"></a>

## v1.6.15 - 2025-02-12

- Set a default lists url to prevent deployment issues
- Update mongodb_version to support Ubuntu 24.04 with 8.0

<a name="v1.6.14"></a>

## v1.6.14 - 2025-02-06

- Update postgis_scripts_version to 3.5 in quick-start-inventory.ini

<a name="v1.6.13"></a>

## v1.6.13 - 2025-01-27

- Update dependencies with vulnerabilities

<a name="v1.6.12"></a>

## v1.6.12 - 2024-11-05

- Don't use ALA's profile service by default to prevent UI errors
- Setup extra var in logger
- Update apikey_check_enabled to use LA_use_CAS value

<a name="v1.6.11"></a>

## v1.6.11 - 2024-10-28

- Added blacklist sample
- bie_hub_collectory_service_url new variable
- Allow to setup bie blacklist file. Configure bie_hub_tabs

<a name="v1.6.10"></a>

## v1.6.10 - 2024-10-16

- Fix typo.
- New variables for alerts, doi and dashboard services

<a name="v1.6.9"></a>

## v1.6.9 - 2024-10-16

- New alerts variables

<a name="v1.6.8"></a>

## v1.6.8 - 2024-10-16

- java 17 support

<a name="v1.6.7"></a>

## v1.6.7 - 2024-10-14

- New GBIF backbone with lucene 6 index fixed
- Fix urls in alerts service
- More work with Ubuntu 24.04

<a name="v1.6.6"></a>

## v1.6.6 - 2024-09-06

- Trying to fix the use of tomcat10 with ubuntu 24.04

<a name="v1.6.5"></a>

## v1.6.5 - 2024-09-06

- Add setfacts tags to -p properties option
- Added tomcat10 to ubuntu 24.04

<a name="v1.6.4"></a>

## v1.6.4 - 2024-07-22

- Correct biocache.queryContext depending on the biocache version

<a name="v1.6.3"></a>

## v1.6.3 - 2024-07-02

- Correct download directory
- image_service_logfile variable for image-service >= 3

<a name="v1.6.2"></a>

## v1.6.2 - 2024-06-07

- Allow to run docker-common playbook by ansiblew for installing common services (nginx, postfix)

<a name="v1.6.1"></a>

## v1.6.1 - 2024-05-21

- Improvements in ala security variables
- Enable/disable events in the la-toolkit
- Generate oidc/jwt keys for userdetails and generalize key generation

<a name="v1.6.0"></a>

## v1.6.0 - 2024-05-14

- JWT new variable
- nginx for docker filter for cas
- Correct host names for cas/spatial that caused docker to not get their variables

<a name="v1.5.9"></a>

## v1.5.9 - 2024-04-29

- Let the pick the default pg version in images using common/set-facts

<a name="v1.5.8"></a>

## v1.5.8 - 2024-04-04

- Workaround for sds-layers untar issues

<a name="v1.5.7"></a>

## v1.5.7 - 2024-04-02

- Correct lucene 6 sha1sum

<a name="v1.5.6"></a>

## v1.5.6 - 2024-04-02

- Added new species_list_ws_url

<a name="v1.5.5"></a>

## v1.5.5 - 2024-03-28

- added cas_extra_scopes

<a name="v1.5.4"></a>

## v1.5.4 - 2024-03-28

- Removing duplicate values. More work for #10
- lint_ini.py utitlity to detect duplicate values in inventories
- Review of generated inventory and review with ALA ones
- spatial new variables
- regions new variables
- docker swarm groups added
- new nameindex using GBIF new taxonomy

<a name="v1.5.3"></a>

## v1.5.3 - 2023-11-07

- Fix for missing docker group

<a name="v1.5.2"></a>

## v1.5.2 - 2023-10-11

- Added logout_action used for cognito

<a name="v1.5.1"></a>

## v1.5.1 - 2023-10-11

- Improved docker support
- Fix undefined new auth variable

<a name="v1.5.0"></a>

## v1.5.0 - 2023-10-05

- Added docker support

<a name="v1.4.3"></a>

## v1.4.3 - 2023-09-05

- Extra inventory argument for data generation
- Use service variables

<a name="v1.4.2"></a>

## v1.4.2 - 2023-07-12

- Use quotes in extra-args for multi args
- Add data quality url for OIDC keys generation
- Fix for regions layout in modern versions
- Mapbox variable. OIDC variable

<a name="v1.4.1"></a>

## v1.4.1 - 2023-06-16

- Generation of OIDC clientId and clientSecret

<a name="v1.4.0"></a>

## v1.4.0 - 2023-06-14

- Events extended data model support
- Correct skin in new regions versions

<a name="v1.3.16"></a>

## v1.3.16 - 2023-04-10

- Fix x_request_id missing variable

<a name="v1.3.15"></a>

## v1.3.15 - 2023-03-29

- Improvements in biocache-service config
- Add etckeeper as pre-deploy dep

<a name="v1.3.14"></a>

## v1.3.14 - 2023-02-20

- Use pg10 for image-service to avoid https://github.com/AtlasOfLivingAustralia/ala-install/issues/610

<a name="v1.3.13"></a>

## v1.3.13 - 2023-02-02

- Added `bie_ws_base_url` but for biocollect

<a name="v1.3.12"></a>

## v1.3.12 - 2022-12-29

- Use tomcat9 in recent biocache-service or collectory

<a name="v1.3.11"></a>

## v1.3.11 - 2022-12-29

- Disable oidc and enable cas by default while we develop something to configure keys and enable/disable
- Security dep fixes

<a name="v1.3.10"></a>

## v1.3.10 - 2022-12-29

- Correct layout in data-quality service for each version
- New biocache variables

<a name="v1.3.9"></a>

## v1.3.9 - 2022-12-21

- Removed hardcoded data-quality version

<a name="v1.3.8"></a>

## v1.3.8 - 2022-12-21

- Updated backbone with last changes in living-atlases/gbif-taxonomy-for-la
- ala-bie google link in literature configuration
- Security fixes in dependencies

<a name="v1.3.7"></a>

## v1.3.7 - 2022-12-14

- Extra variables used by BIE service

<a name="v1.3.6"></a>

## v1.3.6 - 2022-12-13

- Added sensitive-data-service to upptime configuration
- Update to new GBIF Backbone Taxonomy (23-11-2022)

<a name="v1.3.5"></a>

## v1.3.5 - 2022-11-10

- Move tomcat selection to the la-toolkit

<a name="v1.3.4"></a>

## v1.3.4 - 2022-11-8

- Added oidc_discovery_url and other oidc related variables

<a name="v1.3.3"></a>

## v1.3.3 - 2022-11-7

- Added tomcat_user for biocache-service > 3

<a name="v1.3.2"></a>

## v1.3.2 - 2022-11-7

- Add data-quality check profiles
- Added java 8/11 for newers versions of ala-hub/biocache-service (same with tomcat)

<a name="v1.3.1"></a>

## v1.3.1 - 2022-10-13

- Fix typo in species_list_version

<a name="v1.3.0"></a>

## v1.3.0 - 2022-10-13

- Added java 8 and 11 dependencies to each module
- Terms of service configuration
- CAS/OIDC enable/disable

<a name="v1.2.55"></a>

## v1.2.55 - 2022-09-26

- postgres/postgis versions now selected by ala-install via https://github.com/AtlasOfLivingAustralia/ala-install/pull/614

<a name="v1.2.54"></a>

## v1.2.54 - 2022-09-16

- Disable some userdetails profile tools (digivol, sandbox and optionally biocollect).
- CAS logo variable `loginLogo`.
- Userdetails creation account support articles

<a name="v1.2.53"></a>

## v1.2.53 - 2022-09-15

- Disable spring mongo sessions in cas < 6
- Disable Flickr in userdetails by default

<a name="v1.2.52"></a>

## v1.2.52 - 2022-09-12

- CAS db uris configuration
- CAS spring session db support

<a name="v1.2.51"></a>

## v1.2.51 - 2022-09-07

- Added OICD url for auth/cas >= 6

<a name="v1.2.50"></a>

## v1.2.50 - 2022-08-04

- Configure geonetwork_db_username with a different username than spatial-ws one

<a name="v1.2.49"></a>

## v1.2.49 - 2022-08-03

- Added new CAS oauth keys variables
- Changed postgresql username for spatial different than postgres

<a name="v1.2.48"></a>

## v1.2.48 - 2022-07-20

- server_tz to general section (used now by collectory and logger)

<a name="v1.2.47"></a>

## v1.2.47 - 2022-07-13

- Remove duplicated and hardcode software versions

<a name="v1.2.46"></a>

## v1.2.46 - 2022-07-12

- Set geoserver_password to the default one (ala-install#556)

<a name="v1.2.45"></a>

## v1.2.45 - 2022-07-11

- Added sensitive-data-service support
- Don't change geoserver password via ansible (ala-install#556)

<a name="v1.2.44"></a>

## v1.2.44 - 2022-06-30

- Added biocache-service >=3 variables

<a name="v1.2.43"></a>

## v1.2.43 - 2022-06-16

- Added ssl-certs to add snake-oil self certs in SSL testing portals

<a name="v1.2.42"></a>

## v1.2.42 - 2022-06-14

- Added upptime support, see: https://upptime.js.org/

<a name="v1.2.41"></a>

## v1.2.41 - 2022-06-07

- Pin a previous version of ala-sensitive-data-service til some issues are fixed

<a name="v1.2.40"></a>

## v1.2.40 - 2022-06-06

- Pin ala-sensitive-data-service version til some issues are fixed

<a name="v1.2.39"></a>

## v1.2.39 - 2022-06-06

- Correct sds_url (for ala-sensitive-data-service)
- Correct solr_url when solrcloud is used

<a name="v1.2.38"></a>

## v1.2.38 - 2022-06-02

- Fix ecodata_apikey generation (thx Naama Arkin for the feedback)

<a name="v1.2.37"></a>

## v1.2.37 - 2022-05-24

- Revert fix for too many redirections bug in spatial (trying to fix in ala-install instead)

<a name="v1.2.36"></a>

## v1.2.36 - 2022-05-19

- Fix zookeeper config generation in clusters

<a name="v1.2.35"></a>

## v1.2.35 - 2022-05-11

- Fix too many redirections bug in spatial

<a name="v1.2.34"></a>

## v1.2.34 - 2022-05-11

- Fix for living-atlases/la-toolkit#9

<a name="v1.2.33"></a>

## v1.2.33 - 2022-05-09

- Added `ala-bie-hub` support

<a name="v1.2.32"></a>

## v1.2.32 - 2022-04-18

- Added biocollect and ecodata support

<a name="v1.2.31"></a>

## v1.2.31 - 2022-04-08

- More work to use collectory >= 3

<a name="v1.2.30"></a>

## v1.2.30 - 2022-03-18

- Pipelines jenkins jobs new variables

<a name="v1.2.29"></a>

## v1.2.29 - 2022-03-02

- Alerts my annotations configuration
- Set def species list when not in use

<a name="v1.2.28"></a>

## v1.2.28 - 2022-02-14

- Pin pipelines version. Set new variables different that default ALA ones
- set new vars different that default ALA ones
- Added extra dashboard variables
- Extra alerts switchs
- Added branding cors variable to setup cors in l-a branding only

<a name="v1.2.27"></a>

## v1.2.27 - 2022-01-31

- Added correct gbif API url and testing one, following: https://github.com/AtlasOfLivingAustralia/ala-install/commit/d7f0ad48529a34d522f5a205d1d2d70cbac49dba
- Fix for https://github.com/living-atlases/generator-living-atlas/issues/19 pipelines is selected for testing without solrcloud. Comment that pipelines needs a solrcloud/zookeeper cluster in inventories.

<a name="v1.2.26"></a>

## v1.2.26 - 2022-01-19

- Move BIE and Spatial lat/lon to inventory from local-extras so can be configured correctly from the toolkit. Please comment default spatial and bie lat/lon from your inventories local-extra.

<a name="v1.2.25"></a>

## v1.2.25 - 2022-01-18

- Partial fix for #10. Use of different collectory variables depending on the version

<a name="v1.2.24"></a>

## v1.2.24 - 2022-01-15

- Use of gbif-backbone of 2021-11-26 (correct, as the previously was the backbone from Sep-2021 incorrectly zip/tar)

<a name="v1.2.23"></a>

## v1.2.23 - 2022-01-13

- Use of gbif-backbone of 2021-11-26

<a name="v1.2.22"></a>

## v1.2.22 - 2021-12-28

- Added namematching current datestamp
- Don't fail on wrong or undeployed branding urls
- Overwrite branding settings always

<a name="v1.2.21"></a>

## v1.2.21 - 2021-12-10

- Correct data-quality variable names

<a name="v1.2.20"></a>

## v1.2.20 - 2021-12-10

- Added namematching webservice and data-quality support
- Enable my annotations
- Added default biocache-hub skin layout
- Added api urls and spark params

<a name="v1.2.19"></a>

## v1.2.19 - 2021-12-01

- Use timestamps for each namedata items

<a name="v1.2.18"></a>

## v1.2.18 - 2021-12-01

- Update namedata and nameindex for latest GBIF Backbone Taxonomy

<a name="v1.2.17"></a>

## v1.2.17 - 2021-11-29

- Updated GBIF Backbone Taxonomy compatible with pipelines

<a name="v1.2.16"></a>

## v1.2.16 - 2021-11-24

- Move biocache_base_url variable to all:vars so when lists are not used is defined

<a name="v1.2.15"></a>

## v1.2.15 - 2021-11-23

- Correct hostname selection for branding if replay and is not defined (for old inventories compatibility)

<a name="v1.2.14"></a>

## v1.2.14 - 2021-11-23

- Set default hostname for branding if replay and is not defined (for old inventories compatibility)

<a name="v1.2.13"></a>

## v1.2.13 - 2021-11-23

- LA_use_solrcloud defaults to false (for old inventories compatibility)

<a name="v1.2.12"></a>

## v1.2.12 - 2021-11-23

- Removed master as worker (following Dave Martin recomendation)
- Added namematching gbif taxonomy to pipelines services.
- Zookeeper with openjdk 11
- Added pre-deploy limit tasks. Cleanup solr pre-deploy tasks

<a name="v1.2.11"></a>

## v1.2.11 - 2021-11-18

- Use master as slave/worker too in pipelines

<a name="v1.2.10"></a>

## v1.2.10 - 2021-11-18

- Fix README documentation
- Improve branding deployment cache clearing (fix wrong url parsing)
- Correct hadoop slaves creation

<a name="v1.2.9"></a>

## v1.2.9 - 2021-11-05

- Restore solr standalone vars to all servers as is used in several roles

<a name="v1.2.8"></a>

## v1.2.8 - 2021-11-01

- Solrcloud support
- Sort services to avoid other orders caused by the use of sets and unnecessary differences in inventories
- Better support of 20.04 in pre-deploy tasks

<a name="v1.2.7"></a>

## v1.2.7 - 2021-10-28

- Fix for #19 (thanks @therobyouknow)

<a name="v1.2.6"></a>

## v1.2.6 - 2021-10-28

- Fix bug when pipelines jenkins is selected in new portals (thanks @therobyouknow)

<a name="v1.2.5"></a>

## v1.2.5 - 2021-10-27

- Fixed issue that prevent correct creation of new LA projects
- Added new SDS variables

<a name="v1.2.4"></a>

## v1.2.4 - 2021-10-26

- Better pipelines support
- Added jenkins pipelines support

<a name="v1.2.3"></a>

## v1.2.3 - 2021-10-19

- Support to multiple deploy host per service. This changed the generator quite deeply so verify your changes in your inventories to review that all is ok.
- Pipelines support.
- Fix bug that prevent to generate .yo-rc.json correctly (so to store previous prompt answers with yeoman > 4 in the same way that versions < 4.0).
- Preserve the extra la-toolkit variables when running from the cmd line.

<a name="v1.2.2"></a>

## v1.2.2 - 2021-10-07

- Added component version selection for the la-toolkit
- Updated all LA module versions to versions pre pipelines integration
- Added new vars for ala-hub and regions artifact selection

<a name="v1.2.1"></a>

## v1.2.1 - 2021-09-22

- Added component version selection for the la-toolkit

<a name="v1.2.0"></a>

## v1.2.0 - 2021-09-05

- Added SDS FAQ variable
- Correct isHub variable check
- Update yeoman and deps
- Remove unused deps
- Update dependencies for security vulnerabilities
- Data hubs support
- Refactor of index.js
- Postinstall of email server with correct configuration

<a name="v1.1.52"></a>

## v1.1.52 - 2021-07-21

- Postinstall of email server with correct configuration

<a name="v1.1.51"></a>

## v1.1.51 - 2021-07-19

- main task renamed to branding task. Use of new branding role.
- Branding deploy script generation

<a name="v1.1.50"></a>

## v1.1.50 - 2021-07-03

- Fix missing var because biocollect is disabled for now
- region vars commmented in local extras as gets precedence over toolkit region vars

<a name="v1.1.49"></a>

## v1.1.49 - 2021-06-16

- Image service upgrade to 1.1.5.1

<a name="v1.1.48"></a>

## v1.1.48 - 2021-06-15

- Image service downgrade

<a name="v1.1.47"></a>

## v1.1.47 - 2021-06-15

- Image service updated

<a name="v1.1.46"></a>

## v1.1.46 - 2021-06-09

- Refactor biocollect vars

<a name="v1.1.45"></a>

## v1.1.45 - 2021-06-07

- Added SDS support and biocollect (but disabled this last one for now)

<a name="v1.1.44"></a>

## v1.1.44 - 2021-06-03

- Remove unnecessary '/' in Snack Oil testing certs. Thanks @cpfaff for the feedback

<a name="v1.1.43"></a>

## v1.1.43 - 2021-05-25

- Fix lost ansiblew exec perms

<a name="v1.1.42"></a>

## v1.1.42 - 2021-05-24

- ansiblew refactor for multiple playbooks and less commands
- set limit correct tagging and reload
- Install requeriments in role dir
- Use fail2ban by default
- Use python3 in mongo-check
- Use ansible packaged limit module
- Update cache in pre-post deploy apt

<a name="v1.1.41"></a>

## v1.1.41 - 2021-05-17

- Update security deps
- Spatial 0.4

<a name="v1.1.40"></a>

## v1.1.40 - 2021-05-11

- Added new blacklist_source var

<a name="v1.1.39"></a>

## v1.1.39 - 2021-04-09

- Fix lint error

<a name="v1.1.38"></a>

## v1.1.38 - 2021-04-05

- Fix lint errors in pre and post-deploy roles

<a name="v1.1.37"></a>

## v1.1.37 - 2021-03-31

- Post-deploy inventories

<a name="v1.1.36"></a>

## v1.1.36 - 2021-03-30

- geonetwork_db password same that layers and pg as by default their share the same user

<a name="v1.1.35"></a>

## v1.1.35 - 2021-03-30

- Layers and pg should share the same password as by default their share the same user
- Don't set google-keys/maxmind keys if undefined or empty

<a name="v1.1.34"></a>

## v1.1.34 - 2021-03-30

- More work in pre-deploy inventories

<a name="v1.1.33"></a>

## v1.1.33 - 2021-03-29

- Simplify newServer playbook call
- Pre-deploy inventories
- Passwords of spatial service moved from all:vars section

<a name="v1.1.32"></a>

## v1.1.32 - 2021-03-24

- Removed default passwords/apikeys that are now in -local-passwords.ini
- More variables from la-toolkit
- Theme configuration
- Change .yml extensions to new .ini in README. Thanks Deniss Marinuks for the feedback
- Add extra and optional inventory -toolkit.ini generated by the la-toolkit to the ansiblew
- Replace apikeys in -local-password.ini from the la-toolkit
- Use of spatial 0.4-SNAPSHOT compatible with tomcat 8
- Echo the ansible resulting ansible-playbook cmd on when no dry run

<a name="v1.1.31"></a>

## v1.1.31 - 2021-03-04

- Migration to tomcat8
- Upgrade of biocache-service for tomcat8

<a name="v1.1.30"></a>

## v1.1.30 - 2021-03-04

- Breaking change: We are joining our inventories in a single one + a single local-extras.ini.
  Please join yourportal-cas-local-extras.ini and yourportal-spatial-local-extra.ini into yourportal-local-extras.ini. Follow the generator suggestions.
- Added new variables to inventories when provided by the la-toolkit.
- Fix parse-domain call.
- Stable logger version.
- Reenable apikey generation and admin user generation (as the ala-install PR where merged)

<a name="v1.1.29"></a>

## v1.1.29 - 2021-02-16

- New versions of alerts and bie-hub

<a name="v1.1.28"></a>

## v1.1.28 - 2021-02-11

- Disable admin user generation while the last ala-install PR are merged

<a name="v1.1.27"></a>

## v1.1.27 - 2021-02-05

- Disable apikey generation while the last ala-install PR are merged

<a name="v1.1.26"></a>

## v1.1.26 - 2021-02-03

- Serveral fixes in apikeys autogeneration and db insertion
- apikeys moved to local-password.ini
- Fix for replay-dont-ask (apikeys missed)

<a name="v1.1.25"></a>

## v1.1.25 - 2021-02-03

- First admin user creation for new LA deployments: https://github.com/AtlasOfLivingAustralia/ala-install/pull/460
- apikeys autogeneration and db insertion: https://github.com/AtlasOfLivingAustralia/ala-install/pull/461

<a name="v1.1.24"></a>

## v1.1.24 - 2021-01-27

- `ansiblew` now admits to exec multiple modules instead of one, for instance: `ansiblew cas spatial lists`

<a name="v1.1.23"></a>

## v1.1.23 - 2021-01-26

- Update our README recommending to use `ala-install` `2.0.5`

<a name="v1.1.22"></a>

## v1.1.22 - 2021-01-26

- Add some news vars to run `dashboard` correctly

<a name="v1.1.21"></a>

## v1.1.21 - 2020-12-17

- Fixes in some `dashboard` service urls

<a name="v1.1.20"></a>

## v1.1.20 - 2020-12-16

- Fixes in `dashboard` service

<a name="v1.1.19"></a>

## v1.1.19 - 2020-12-15

- Upgrade `doi` and `alerts` service

<a name="v1.1.18"></a>

## v1.1.18 - 2020-12-15

- Downgrade biocache-service to `2.2.3` as newer versions require tomcat8/9

<a name="v1.1.17"></a>

## v1.1.17 - 2020-12-14

- LA software versions updated

<a name="v1.1.16"></a>

## v1.1.16 - 2020-12-14

- Partial improvements for #9 adding more documentation in `local-extras` about how to configure the api_keys

<a name="v1.1.15"></a>

## v1.1.15 - 2020-12-11

- Fix typo in `locahost` (#8) and `mail_smtp_host` instead of `mail_smtp_port` instead of `mail.smtp.host` etc
- Update README recommending to use `ala-install` `2.0.3`

<a name="v1.1.14"></a>

## v1.1.14 - 2020-12-04

- Increased download offline queue values to default ones

<a name="v1.1.13"></a>

## v1.1.13 - 2020-12-02

- Changed comment of `prod` to `production` as doi deployment_env
- Update README recommending to use `ala-install` `2.0.2`

<a name="v1.1.12"></a>

## v1.1.12 - 2020-11-27

- Added `alerts_apikey` variable for `biocache-hubs`.

<a name="v1.1.11"></a>

## v1.1.11 - 2020-11-25

- Added `skip_demo_etc_hosts` variable to skip `/etc/hosts` modification

<a name="v1.1.10"></a>

## v1.1.10 - 2020-11-20

- Added additional options to `ansiblew` (`-n` abbreviation, `--extra` and `--continue` on failure)

<a name="v1.1.9"></a>

## v1.1.9 - 2020-11-20

- Added slash to doi api url that made biocache-service to not start

<a name="v1.1.8"></a>

## v1.1.8 - 2020-11-19

- Removed wrong variable

<a name="v1.1.7"></a>

## v1.1.7 - 2020-11-19

- Reorder doi optional service vars used by bioache and others

<a name="v1.1.6"></a>

## v1.1.6 - 2020-11-19

- Added several new variables to prevent default ALA values. Thanks to @jloomisVCE for his feedback
- New variables added to `local-extra.sample` (like additional support emails), please compare yours with the `.sample` with some tool like `meld` to see the differences.

<a name="v1.1.5"></a>

## v1.1.5 - 2020-11-03

- Fix default value of `doi_service_url` when the DOI service is not installed or enabled. Thanks to @jloomisVCE for the feedback. It seems that this brokes the downloads

<a name="v1.1.4"></a>

## v1.1.4 - 2020-10-28

- Updated README
- Set default value for `facets_cached` in `biocache-hub`.

<a name="v1.1.3"></a>

## v1.1.3 - 2020-10-27

- Updated README

<a name="v1.1.2"></a>

## v1.1.2 - 2020-10-27

- Updated README, thanks to @jloomisVCE for the feedback
- DOI service updated to version 1.1

<a name="v1.1.1"></a>

## v1.1.1 - 2020-10-19

### Layouts

- set `header_and_footer_version` to `2` as in the default in new layouts
- remove old `skin_layout` variables after PR https://github.com/AtlasOfLivingAustralia/ala-install/pull/443

<a name="v1.1.0"></a>

## v1.1.0 - 2020-10-19

### Layouts

- Configurable layouts per service. This prevents that `skin_layout` variable is overwritten when several services run in the same server
