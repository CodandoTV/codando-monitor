window.__ModuleLoader__.load({
	id: "@codando/dsh-codando-monitor",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
		Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
		const react = require("react");
		const h = react.createElement;

		/** Dictionary namespace owned by this plugin. */
		const NS = "codando-monitor";
		const SNAPSHOT_PATH = "api/codando-monitor/snapshot";
		const CONTRIBUTORS_PATH = "api/codando-monitor/contributors";
		const RELEASES_PATH = "api/codando-monitor/releases";
		const REFRESH_MS = 60_000;
		const RETRY_MS = 15_000;
		const GROUP_PAGE = 12;
		const RELEASE_PAGE = 8;
		const RELEASE_PREVIEW_LINES = 2;
		const TOP_CONTRIBUTORS = 5;
		const SPLIT_HANDLE = 14;
		const SPLIT_STACK_BELOW = 760;
		const SPLIT_MIN_ISSUES = 340;
		const SPLIT_MIN_RELEASES = 300;
		const SPLIT_DEFAULT = 0.5;
		const SPLIT_STEP = 0.02;

		const en = {
			"panel.label": "CodandoTV",
			"header.repos.one": "{n} repository",
			"header.repos.other": "{n} repositories",
			"header.updated": "Updated {time}",
			"header.auto": "Refreshes every minute",
			"action.refresh": "Refresh",
			"action.refreshing": "Refreshing…",
			"action.retry": "Try again",
			"action.showAll": "Show all {n}",
			"action.showLess": "Show less",
			"stat.issues": "Open issues",
			"stat.issues.hint.one": "in {n} repository",
			"stat.issues.hint.other": "across {n} repositories",
			"stat.stars": "Total stars",
			"stat.stars.hint.one": "summed over {n} repository",
			"stat.stars.hint.other": "summed over {n} repositories",
			"stat.contributors": "Contributors",
			"stat.contributors.hint": "unique people across the org",
			"split.resize": "Resize the issues panel",
			"split.hint": "Drag to resize · double-click to reset",
			"issues.title": "Open issues",
			"issues.count.one": "{n} open issue",
			"issues.count.other": "{n} open",
			"issues.viewAll": "View on GitHub",
			"issues.empty": "No open issues right now.",
			"issues.emptyRepo": "No open issues in this repository.",
			"issues.comments": "{n} comments",
			"issues.truncated": "Only the {n} most recent issues are shown.",
			"issues.filter": "Repository",
			"issues.filter.all": "All repositories ({n})",
			"issues.filteredCount": "{shown} of {total}",
			"issues.noMilestone": "No milestone",
			"issues.groupCount.one": "{n} issue",
			"issues.groupCount.other": "{n} issues",
			"issues.due": "due {date}",
			"issues.showingSome": "showing {shown} of {total}",
			"contributors.title": "Contributors",
			"contributors.count.one": "{n} person",
			"contributors.count.other": "{n} people",
			"contributors.empty": "No contributors found.",
			"contributors.commits.one": "{n} contribution",
			"contributors.commits.other": "{n} contributions",
			"contributors.repos.one": "{n} repository",
			"contributors.repos.other": "{n} repositories",
			"contributors.bot": "bot",
			"contributors.partial": "Could not read: {repos}",
			"contributors.error": "Could not load contributors.",
			"contributors.expand": "Show the other {n} contributors",
			"contributors.collapse": "Show fewer contributors",
			"releases.title": "Latest releases",
			"releases.count.one": "{n} release",
			"releases.count.other": "{n} releases",
			"releases.empty": "No releases yet.",
			"releases.prerelease": "pre-release",
			"releases.showNotes": "Expand notes",
			"releases.hideNotes": "Collapse notes",
			"releases.showMore": "Show more ({n})",
			"releases.partial": "Could not read: {repos}",
			"repos.title": "Top repositories",
			"repos.stars.one": "{n} star",
			"repos.stars.other": "{n} stars",
			"state.loading": "Loading GitHub data…",
			"state.contributors": "Counting contributors…",
			"state.releases": "Loading releases…",
			"error.title": "Could not load GitHub data",
			"error.hint": "Check that the GitHub CLI is signed in on this machine, then try again.",
			"footer.note": "Read live from GitHub through the gh CLI and cached on the host.",
			"time.now": "just now",
			"time.minutes": "{n}m ago",
			"time.hours": "{n}h ago",
			"time.days": "{n}d ago",
			"time.months": "{n}mo ago",
			"time.years": "{n}y ago"
		};

		const pt = {
			"panel.label": "CodandoTV",
			"header.repos.one": "{n} repositório",
			"header.repos.other": "{n} repositórios",
			"header.updated": "Atualizado às {time}",
			"header.auto": "Atualiza a cada minuto",
			"action.refresh": "Atualizar",
			"action.refreshing": "Atualizando…",
			"action.retry": "Tentar de novo",
			"action.showAll": "Ver todos ({n})",
			"action.showLess": "Ver menos",
			"stat.issues": "Issues abertas",
			"stat.issues.hint.one": "em {n} repositório",
			"stat.issues.hint.other": "em {n} repositórios",
			"stat.stars": "Total de estrelas",
			"stat.stars.hint.one": "somadas em {n} repositório",
			"stat.stars.hint.other": "somadas em {n} repositórios",
			"stat.contributors": "Contribuidores",
			"stat.contributors.hint": "pessoas únicas na organização",
			"split.resize": "Redimensionar o painel de issues",
			"split.hint": "Arraste para redimensionar · clique duplo para restaurar",
			"issues.title": "Issues abertas",
			"issues.count.one": "{n} aberta",
			"issues.count.other": "{n} abertas",
			"issues.viewAll": "Ver no GitHub",
			"issues.empty": "Nenhuma issue aberta agora.",
			"issues.emptyRepo": "Nenhuma issue aberta neste repositório.",
			"issues.comments": "{n} comentários",
			"issues.truncated": "Apenas as {n} issues mais recentes são exibidas.",
			"issues.filter": "Repositório",
			"issues.filter.all": "Todos os repositórios ({n})",
			"issues.filteredCount": "{shown} de {total}",
			"issues.noMilestone": "Sem milestone",
			"issues.groupCount.one": "{n} issue",
			"issues.groupCount.other": "{n} issues",
			"issues.due": "vence {date}",
			"issues.showingSome": "mostrando {shown} de {total}",
			"contributors.title": "Contribuidores",
			"contributors.count.one": "{n} pessoa",
			"contributors.count.other": "{n} pessoas",
			"contributors.empty": "Nenhum contribuidor encontrado.",
			"contributors.commits.one": "{n} contribuição",
			"contributors.commits.other": "{n} contribuições",
			"contributors.repos.one": "{n} repositório",
			"contributors.repos.other": "{n} repositórios",
			"contributors.bot": "bot",
			"contributors.partial": "Não foi possível ler: {repos}",
			"contributors.error": "Não foi possível carregar os contribuidores.",
			"contributors.expand": "Mostrar os outros {n} contribuidores",
			"contributors.collapse": "Mostrar menos contribuidores",
			"releases.title": "Últimas releases",
			"releases.count.one": "{n} release",
			"releases.count.other": "{n} releases",
			"releases.empty": "Nenhuma release encontrada.",
			"releases.prerelease": "pré-release",
			"releases.showNotes": "Expandir notas",
			"releases.hideNotes": "Recolher notas",
			"releases.showMore": "Ver mais ({n})",
			"releases.partial": "Não foi possível ler: {repos}",
			"repos.title": "Principais repositórios",
			"repos.stars.one": "{n} estrela",
			"repos.stars.other": "{n} estrelas",
			"state.loading": "Carregando dados do GitHub…",
			"state.contributors": "Contando contribuidores…",
			"state.releases": "Carregando releases…",
			"error.title": "Não foi possível carregar os dados do GitHub",
			"error.hint": "Verifique se o GitHub CLI está autenticado nesta máquina e tente de novo.",
			"footer.note": "Lido ao vivo do GitHub pelo gh CLI e cacheado no host.",
			"time.now": "agora",
			"time.minutes": "há {n}min",
			"time.hours": "há {n}h",
			"time.days": "há {n}d",
			"time.months": "há {n} meses",
			"time.years": "há {n} anos"
		};

		const MUTED = { opacity: 0.62 };
		const CARD = {
			background: "color-mix(in srgb, currentColor 5%, transparent)",
			border: "1px solid color-mix(in srgb, currentColor 14%, transparent)",
			borderRadius: 12,
			padding: 16,
			minWidth: 0
		};
		const ROW_DIVIDER = "1px solid color-mix(in srgb, currentColor 10%, transparent)";
		const LINK = {
			color: "inherit",
			textDecoration: "underline",
			textDecorationColor: "color-mix(in srgb, currentColor 32%, transparent)",
			textUnderlineOffset: "2px"
		};
		const BUTTON = {
			font: "inherit",
			fontSize: 12.5,
			padding: "7px 12px",
			borderRadius: 8,
			border: "1px solid color-mix(in srgb, currentColor 20%, transparent)",
			background: "color-mix(in srgb, currentColor 8%, transparent)",
			color: "inherit",
			cursor: "pointer"
		};
		const SELECT = {
			font: "inherit",
			fontSize: 12.5,
			padding: "4px 6px",
			borderRadius: 7,
			border: "1px solid color-mix(in srgb, currentColor 20%, transparent)",
			background: "color-mix(in srgb, currentColor 6%, transparent)",
			color: "inherit",
			maxWidth: 300
		};

		/** Human-readable failure text for any thrown value. */
		function messageOf(error) {
			return error instanceof Error ? error.message : String(error);
		}

		/** Format a count with the page's locale grouping. */
		function count(value) {
			return typeof value === "number" ? value.toLocaleString() : "…";
		}

		/** Pick the singular or plural dictionary entry for a count. */
		function plural(t, base, amount, params = {}) {
			return t(`${base}.${amount === 1 ? "one" : "other"}`, { n: amount, ...params });
		}

		/** Resolve one Host route against the application base. */
		async function getJson(path, force, signal) {
			const url = new URL(path, document.baseURI);
			if (force) url.searchParams.set("refresh", "1");
			const response = await fetch(url.href, {
				signal,
				credentials: "same-origin",
				headers: { accept: "application/json" }
			});
			const body = await response.json().catch(() => null);
			if (!response.ok) {
				throw new Error(body?.error ?? `HTTP ${response.status}`);
			}
			return body ?? {};
		}

		/** Compact relative time such as `3d ago`. */
		function timeAgo(iso, t) {
			const elapsed = Math.max(1, (Date.now() - new Date(iso).getTime()) / 1000);
			if (elapsed < 60) return t("time.now");
			const minutes = elapsed / 60;
			if (minutes < 60) return t("time.minutes", { n: Math.floor(minutes) });
			const hours = minutes / 60;
			if (hours < 24) return t("time.hours", { n: Math.floor(hours) });
			const days = hours / 24;
			if (days < 31) return t("time.days", { n: Math.floor(days) });
			const months = days / 30;
			if (months < 12) return t("time.months", { n: Math.floor(months) });
			return t("time.years", { n: Math.floor(months / 12) });
		}

		/**
		 * Turn release-note markdown into readable plain-text lines. Only the
		 * structural markers are removed; the result is always rendered as text.
		 */
		function noteLines(body) {
			return String(body ?? "")
				.replace(/\r\n?/g, "\n")
				.split("\n")
				.map((line) =>
					line
						.trim()
						.replace(/^#{1,6}\s+/, "")
						.replace(/^[*+-]\s+/, "• ")
						.replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
						.replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
						.replace(/\*\*(.+?)\*\*/g, "$1")
						.replace(/__(.+?)__/g, "$1")
						.replace(/`([^`]+)`/g, "$1")
				);
		}

		/** A block heading shared by the dashboard sections. */
		function SectionHeading({ title, detail, action }) {
			return h(
				"div",
				{
					style: {
						display: "flex",
						alignItems: "baseline",
						gap: 8,
						flexWrap: "wrap",
						marginBottom: 10
					}
				},
				h("h2", { style: { margin: 0, fontSize: 14.5, fontWeight: 650 } }, title),
				detail === undefined ? null : h("span", { style: { ...MUTED, fontSize: 12.5 } }, detail),
				action === undefined ? null : h("span", { style: { marginLeft: "auto", fontSize: 12.5 } }, action)
			);
		}

		function StatCard({ label, value, hint }) {
			return h(
				"div",
				{ style: CARD },
				h(
					"div",
					{
						style: {
							...MUTED,
							fontSize: 11.5,
							textTransform: "uppercase",
							letterSpacing: "0.07em",
							fontWeight: 600
						}
					},
					label
				),
				h("div", { style: { fontSize: 32, fontWeight: 650, lineHeight: 1.15, marginTop: 6 } }, value),
				h("div", { style: { ...MUTED, fontSize: 12.5, marginTop: 4 } }, hint)
			);
		}

		function ErrorBanner({ t, error }) {
			return h(
				"div",
				{
					style: {
						...CARD,
						borderColor: "color-mix(in srgb, #f85149 45%, transparent)",
						background: "color-mix(in srgb, #f85149 9%, transparent)"
					}
				},
				h("div", { style: { fontWeight: 600, marginBottom: 4 } }, t("error.title")),
				h("div", { style: { ...MUTED, fontSize: 12.5 } }, t("error.hint")),
				error === undefined
					? null
					: h(
							"div",
							{
								style: {
									fontSize: 11.5,
									marginTop: 8,
									fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
									wordBreak: "break-word"
								}
							},
							error
						)
			);
		}

		function IssueRow({ issue, t }) {
			const labels = issue.labels.slice(0, 3);
			const meta = [
				h(
					"span",
					{
						key: "repo",
						style: {
							padding: "1px 6px",
							borderRadius: 5,
							background: "color-mix(in srgb, currentColor 8%, transparent)",
							fontSize: 11.5
						}
					},
					issue.repo
				),
				h("span", { key: "number", style: { fontVariantNumeric: "tabular-nums" } }, `#${issue.number}`),
				h("span", { key: "dot1" }, "·"),
				h(
					"a",
					{
						key: "author",
						href: issue.authorUrl ?? `https://github.com/${issue.author}`,
						target: "_blank",
						rel: "noreferrer",
						style: { color: "inherit" }
					},
					issue.author
				),
				h("span", { key: "dot2" }, "·"),
				h("span", { key: "age" }, timeAgo(issue.createdAt, t)),
				issue.comments > 0
					? h("span", { key: "comments" }, `· ${t("issues.comments", { n: issue.comments })}`)
					: null
			];

			return h(
				"article",
				{ style: { padding: "10px 0", borderTop: ROW_DIVIDER } },
				h(
					"a",
					{
						href: issue.url,
						target: "_blank",
						rel: "noreferrer",
						style: { ...LINK, fontWeight: 560, fontSize: 13.5, lineHeight: 1.4, textDecoration: "none" }
					},
					issue.title
				),
				h(
					"div",
					{
						style: {
							...MUTED,
							display: "flex",
							alignItems: "center",
							gap: 6,
							flexWrap: "wrap",
							fontSize: 12,
							marginTop: 5
						}
					},
					meta,
					labels.map((label) =>
						h(
							"span",
							{
								key: `label-${label.name}`,
								style: { display: "inline-flex", alignItems: "center", gap: 4, marginLeft: 2 }
							},
							h("span", {
								style: {
									width: 6,
									height: 6,
									borderRadius: 3,
									background: `#${label.color ?? "8b949e"}`
								}
							}),
							label.name
						)
					)
				)
			);
		}

		/** The repository segment of a `CodandoTV/name` full name. */
		function shortRepo(fullName) {
			const at = fullName.lastIndexOf("/");
			return at === -1 ? fullName : fullName.slice(at + 1);
		}

		/** Open issues grouped by milestone, with a repository filter. */
		function IssuesCard({ state, t, org }) {
			const [showAll, setShowAll] = react.useState(false);
			const [repo, setRepo] = react.useState("all");
			const data = state.data;
			const issues = data?.issues;
			const all = issues?.items ?? [];
			const filtered = repo === "all" ? all : all.filter((issue) => issue.repo === repo);
			const repos = issues?.byRepo ?? [];

			const groups = [];
			const byMilestone = new Map();
			for (const issue of filtered) {
				const title = issue.milestone?.title ?? null;
				const key = title ?? "";
				let group = byMilestone.get(key);
				if (group === undefined) {
					group = { title, dueOn: issue.milestone?.dueOn ?? null, items: [] };
					byMilestone.set(key, group);
					groups.push(group);
				}
				if (group.dueOn === null && issue.milestone?.dueOn !== null && issue.milestone?.dueOn !== undefined) {
					group.dueOn = issue.milestone.dueOn;
				}
				group.items.push(issue);
			}
			groups.sort((a, b) =>
				a.title === null ? 1 : b.title === null ? -1 : a.title.localeCompare(b.title, undefined, { numeric: true })
			);

			const shown = groups.reduce((total, group) => total + Math.min(group.items.length, GROUP_PAGE), 0);
			const truncated = filtered.length > shown;
			const target =
				repo === "all" ? `https://github.com/orgs/${org}/issues` : `https://github.com/${repo}/issues`;

			return h(
				"section",
				{ style: CARD },
				h(SectionHeading, {
					title: t("issues.title"),
					detail:
						issues === undefined
							? undefined
							: repo === "all"
								? plural(t, "issues.count", all.length, { n: count(all.length) })
								: t("issues.filteredCount", { shown: count(filtered.length), total: count(all.length) }),
					action:
						issues === undefined
							? undefined
							: h(
									"a",
									{ href: target, target: "_blank", rel: "noreferrer", style: LINK },
									t("issues.viewAll")
								)
				}),
				repos.length > 0
					? h(
							"div",
							{ style: { display: "flex", alignItems: "center", gap: 8, margin: "2px 0 4px" } },
							h(
								"label",
								{ style: { ...MUTED, fontSize: 11.5 }, htmlFor: "codando-monitor-repo" },
								t("issues.filter")
							),
							h(
								"select",
								{
									id: "codando-monitor-repo",
									value: repo,
									onChange: (event) => {
										setRepo(event.target.value);
										setShowAll(false);
									},
									style: SELECT
								},
								h("option", { value: "all" }, t("issues.filter.all", { n: all.length })),
								repos.map((entry) =>
									h(
										"option",
										{ key: entry.repo, value: entry.repo },
										`${shortRepo(entry.repo)} (${entry.count})`
									)
								)
							)
						)
					: null,
				state.status === "error" ? h(ErrorBanner, { t, error: state.error }) : null,
				filtered.length === 0
					? state.status === "error"
						? null
						: h(
								"div",
								{ style: { ...MUTED, fontSize: 12.5, padding: "8px 0" } },
								state.status === "loading"
									? t("state.loading")
									: repo === "all"
										? t("issues.empty")
										: t("issues.emptyRepo")
							)
					: groups.map((group, index) => {
							const rows = showAll ? group.items : group.items.slice(0, GROUP_PAGE);
							return h(
								"div",
								{ key: group.title ?? "__none", style: { marginTop: index === 0 ? 6 : 14 } },
								h(
									"div",
									{
										style: {
											display: "flex",
											alignItems: "baseline",
											gap: 8,
											flexWrap: "wrap",
											padding: "5px 8px",
											borderRadius: 6,
											background: "color-mix(in srgb, currentColor 4%, transparent)"
										}
									},
									h(
										"span",
										{ style: { fontWeight: 650, fontSize: 12.5 } },
										group.title ?? t("issues.noMilestone")
									),
									h(
										"span",
										{ style: { ...MUTED, fontSize: 11.5 } },
										plural(t, "issues.groupCount", group.items.length)
									),
									group.dueOn === null
										? null
										: h(
												"span",
												{ style: { ...MUTED, fontSize: 11.5 } },
												t("issues.due", { date: new Date(group.dueOn).toLocaleDateString() })
											),
									rows.length < group.items.length
										? h(
												"span",
												{ style: { marginLeft: "auto", ...MUTED, fontSize: 11.5 } },
												t("issues.showingSome", { shown: rows.length, total: group.items.length })
											)
										: null
								),
								rows.map((issue) => h(IssueRow, { key: issue.url, issue, t }))
							);
						}),
				(showAll ? filtered.length > GROUP_PAGE : truncated)
					? h(
							"button",
							{
								type: "button",
								onClick: () => setShowAll((value) => !value),
								style: { ...BUTTON, marginTop: 12 }
							},
							showAll ? t("action.showLess") : t("action.showAll", { n: filtered.length })
						)
					: null,
				issues?.truncated === true
					? h(
							"div",
							{ style: { ...MUTED, fontSize: 11.5, marginTop: 10 } },
							t("issues.truncated", { n: count(issues.total) })
						)
					: null
			);
		}

		function ContributorChip({ person, t }) {
			const contributions = plural(t, "contributors.commits", person.contributions, {
				n: count(person.contributions)
			});
			const repos = plural(t, "contributors.repos", person.repos.length);
			return h(
				"div",
				{
					title: `${contributions} · ${repos}`,
					style: {
						display: "inline-flex",
						alignItems: "center",
						gap: 7,
						padding: "4px 10px 4px 5px",
						borderRadius: 999,
						background: "color-mix(in srgb, currentColor 5%, transparent)",
						border: "1px solid color-mix(in srgb, currentColor 12%, transparent)",
						minWidth: 0
					}
				},
				person.avatarUrl === null
					? h("span", { style: { width: 22, height: 22, flex: "0 0 auto" } })
					: h("img", {
							src: person.avatarUrl,
							alt: "",
							width: 22,
							height: 22,
							loading: "lazy",
							style: { borderRadius: 11, display: "block", flex: "0 0 auto" }
						}),
				h(
					"a",
					{
						href: person.url,
						target: "_blank",
						rel: "noreferrer",
						style: {
							...LINK,
							textDecoration: "none",
							fontSize: 12.5,
							fontWeight: 560,
							maxWidth: 150,
							overflow: "hidden",
							textOverflow: "ellipsis",
							whiteSpace: "nowrap"
						}
					},
					person.login
				),
				person.login.endsWith("[bot]")
					? h(
							"span",
							{
								style: {
									fontSize: 10,
									padding: "0 5px",
									borderRadius: 4,
									background: "color-mix(in srgb, currentColor 10%, transparent)",
									...MUTED
								}
							},
							t("contributors.bot")
						)
					: null,
				h(
					"span",
					{
						style: {
							...MUTED,
							fontSize: 11.5,
							fontVariantNumeric: "tabular-nums",
							whiteSpace: "nowrap"
						}
					},
					count(person.contributions)
				)
			);
		}

		/** Top contributors above the feed, collapsed to five plus a `+N` chip. */
		function ContributorsStrip({ state, t }) {
			const [showAll, setShowAll] = react.useState(false);
			const data = state.data;
			const items = data?.items ?? [];
			const visible = showAll ? items : items.slice(0, TOP_CONTRIBUTORS);
			const hidden = Math.max(0, items.length - TOP_CONTRIBUTORS);
			const failures = data?.failures ?? [];
			const emptyText = state.status === "loading" ? t("state.contributors") : t("contributors.empty");
			const toggleLabel = showAll
				? t("contributors.collapse")
				: t("contributors.expand", { n: hidden });
			const errorLine =
				state.status === "error"
					? h(
							"div",
							{ style: { ...MUTED, fontSize: 12.5, padding: "2px 0 4px" } },
							`${t("contributors.error")} ${state.error ?? ""}`.trim()
						)
					: null;

			return h(
				"section",
				{ style: { ...CARD, padding: "13px 16px" } },
				h(SectionHeading, {
					title: t("contributors.title"),
					detail: data === undefined ? undefined : plural(t, "contributors.count", data.total, { n: count(data.total) })
				}),
				errorLine,
				items.length === 0
					? state.status === "error"
						? null
						: h(
								"div",
								{ style: { ...MUTED, fontSize: 12.5, padding: "2px 0 4px" } },
								failures.length > 0
									? t("contributors.partial", { repos: failures.join(", ") })
									: emptyText
							)
					: h(
							"div",
							{ style: { display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 } },
							visible.map((person) => h(ContributorChip, { key: person.login, person, t })),
							hidden > 0
								? h(
										"button",
										{
											type: "button",
											"aria-expanded": showAll,
											"aria-label": toggleLabel,
											title: toggleLabel,
											onClick: () => setShowAll((value) => !value),
											style: { ...BUTTON, padding: "5px 11px", borderRadius: 999, fontWeight: 600 }
										},
										showAll ? t("action.showLess") : `+${hidden}`
									)
								: null
						),
				items.length > 0 && failures.length > 0
					? h(
							"div",
							{ style: { ...MUTED, fontSize: 11.5, marginTop: 8 } },
							t("contributors.partial", { repos: failures.join(", ") })
						)
					: null
			);
		}

		/** Two-line release notes with a measured expand/collapse control. */
		function ReleaseNotes({ body, t }) {
			const lines = react.useMemo(() => noteLines(body), [body]);
			const nonEmpty = react.useMemo(
				() => lines.filter((line) => line.trim() !== ""),
				[lines]
			);
			const preview = nonEmpty.slice(0, RELEASE_PREVIEW_LINES).join("\n");
			const full = lines.join("\n").trim();
			const [open, setOpen] = react.useState(false);
			const noteRef = react.useRef(null);
			const [clipped, setClipped] = react.useState(false);

			react.useLayoutEffect(() => {
				if (open || preview.length === 0) return undefined;
				const element = noteRef.current;
				if (element === null) return undefined;
				const measure = () => setClipped(element.scrollHeight > element.clientHeight + 1);
				measure();
				if (typeof ResizeObserver === "undefined") return undefined;
				const observer = new ResizeObserver(measure);
				observer.observe(element);
				return () => observer.disconnect();
			}, [open, preview]);

			if (nonEmpty.length === 0) return null;
			const expandable = open || clipped || nonEmpty.length > RELEASE_PREVIEW_LINES;

			return h(
				"div",
				{ style: { marginTop: 6 } },
				h(
					"div",
					{
						ref: noteRef,
						style: {
							...MUTED,
							fontSize: 12.5,
							lineHeight: 1.5,
							whiteSpace: "pre-wrap",
							overflowWrap: "anywhere",
							...(open
								? {}
								: {
										display: "-webkit-box",
										WebkitLineClamp: RELEASE_PREVIEW_LINES,
										WebkitBoxOrient: "vertical",
										overflow: "hidden",
										maxHeight: 38
									})
						}
					},
					open ? full : preview
				),
				expandable
					? h(
							"button",
							{
								type: "button",
								"aria-expanded": open,
								onClick: () => setOpen((value) => !value),
								style: {
									...BUTTON,
									marginTop: 6,
									padding: "3px 8px",
									fontSize: 11.5,
									background: "transparent"
								}
							},
							open ? t("releases.hideNotes") : t("releases.showNotes")
						)
					: null
			);
		}

		function ReleaseRow({ release, t }) {
			const published =
				release.publishedAt === null || release.publishedAt === undefined
					? null
					: new Date(release.publishedAt);
			const age =
				published === null || Number.isNaN(published.getTime())
					? null
					: timeAgo(release.publishedAt, t);
			const showTag = release.title !== release.tag;

			return h(
				"article",
				{ style: { padding: "10px 0", borderTop: ROW_DIVIDER } },
				h(
					"div",
					{ style: { display: "flex", alignItems: "baseline", gap: 7, flexWrap: "wrap" } },
					h(
						"a",
						{
							href: release.url,
							target: "_blank",
							rel: "noreferrer",
							style: { ...LINK, fontWeight: 560, fontSize: 13.5, lineHeight: 1.4, textDecoration: "none" }
						},
						release.title
					),
					release.prerelease
						? h(
								"span",
								{
									style: {
										fontSize: 10.5,
										padding: "1px 6px",
										borderRadius: 5,
										border: "1px solid color-mix(in srgb, currentColor 20%, transparent)",
										...MUTED
									}
								},
								t("releases.prerelease")
							)
						: null
				),
				h(
					"div",
					{
						style: {
							...MUTED,
							display: "flex",
							alignItems: "center",
							gap: 6,
							flexWrap: "wrap",
							fontSize: 11.5,
							marginTop: 4
						}
					},
					h(
						"a",
						{
							href: release.repoUrl,
							target: "_blank",
							rel: "noreferrer",
							style: {
								color: "inherit",
								padding: "1px 6px",
								borderRadius: 5,
								background: "color-mix(in srgb, currentColor 8%, transparent)"
							}
						},
						release.repo
					),
					showTag
						? h(
								"span",
								{
									style: {
										padding: "1px 6px",
										borderRadius: 5,
										border: "1px solid color-mix(in srgb, currentColor 12%, transparent)",
										fontVariantNumeric: "tabular-nums"
									}
								},
								release.tag
							)
						: null,
					age === null
						? null
						: h("span", { title: published.toLocaleDateString() }, `· ${age}`)
				),
				h(ReleaseNotes, { body: release.body, t })
			);
		}

		function ReleasesCard({ state, t }) {
			const [showAll, setShowAll] = react.useState(false);
			const data = state.data;
			const items = data?.items ?? [];
			const visible = showAll ? items : items.slice(0, RELEASE_PAGE);
			const failures = data?.failures ?? [];

			return h(
				"section",
				{ style: CARD },
				h(SectionHeading, {
					title: t("releases.title"),
					detail: data === undefined ? undefined : plural(t, "releases.count", data.total, { n: count(data.total) })
				}),
				state.status === "error" ? h(ErrorBanner, { t, error: state.error }) : null,
				items.length === 0
					? state.status === "error"
						? null
						: h(
								"div",
								{ style: { ...MUTED, fontSize: 12.5, padding: "8px 0" } },
								state.status === "loading"
									? t("state.releases")
									: failures.length > 0
										? t("releases.partial", { repos: failures.join(", ") })
										: t("releases.empty")
							)
					: h("div", null, visible.map((release) => h(ReleaseRow, { key: release.id, release, t }))),
				items.length > RELEASE_PAGE
					? h(
							"button",
							{
								type: "button",
								onClick: () => setShowAll((value) => !value),
								style: { ...BUTTON, marginTop: 12 }
							},
							showAll ? t("action.showLess") : t("releases.showMore", { n: items.length })
						)
					: null,
				items.length > 0 && failures.length > 0
					? h(
							"div",
							{ style: { ...MUTED, fontSize: 11.5, marginTop: 10 } },
							t("releases.partial", { repos: failures.join(", ") })
						)
					: null
			);
		}

		function ReposCard({ state, t }) {
			const repos = state.data?.stars?.top ?? [];
			if (repos.length === 0) return null;

			return h(
				"section",
				{ style: CARD },
				h(SectionHeading, { title: t("repos.title") }),
				repos.map((repo, index) =>
					h(
						"div",
						{
							key: repo.name,
							style: {
								display: "grid",
								gridTemplateColumns: "minmax(0, 1fr) auto auto",
								alignItems: "center",
								gap: 12,
								padding: "7px 0",
								borderTop: index === 0 ? "none" : ROW_DIVIDER
							}
						},
						h(
							"div",
							{ style: { display: "flex", alignItems: "baseline", gap: 7, minWidth: 0 } },
							h(
								"a",
								{
									href: repo.url,
									target: "_blank",
									rel: "noreferrer",
									style: {
										...LINK,
										textDecoration: "none",
										fontSize: 13,
										fontWeight: 560,
										overflow: "hidden",
										textOverflow: "ellipsis",
										whiteSpace: "nowrap"
									}
								},
								repo.name
							),
							repo.language === null
								? null
								: h("span", { style: { ...MUTED, fontSize: 11.5 } }, repo.language),
							repo.archived === true
								? h("span", { style: { ...MUTED, fontSize: 11.5 } }, "archived")
								: null
						),
						h(
							"span",
							{ style: { ...MUTED, fontSize: 11.5, width: 28, textAlign: "right" } },
							repo.fork === true ? "fork" : ""
						),
						h(
							"span",
							{
								style: {
									fontSize: 12.5,
									fontVariantNumeric: "tabular-nums",
									whiteSpace: "nowrap",
									textAlign: "right"
								},
								title: plural(t, "repos.stars", repo.stars, { n: count(repo.stars) })
							},
							`★ ${count(repo.stars)}`
						)
					)
				)
			);
		}

		/** One icon for the sidebar's panel list. */
		function PanelIcon({ size = 18 }) {
			return h(
				"svg",
				{
					width: size,
					height: size,
					viewBox: "0 0 16 16",
					fill: "currentColor",
					"aria-hidden": "true",
					style: { display: "block" }
				},
				h("path", {
					d: "M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0 0 16 8c0-4.42-3.58-8-8-8Z"
				})
			);
		}

		/** Clamp the issues share of the split row so both cards keep their minimum width. */
		function clampRatio(value, width) {
			if (!Number.isFinite(width) || width <= 0) return SPLIT_DEFAULT;
			const lower = Math.max(SPLIT_MIN_ISSUES / width, 0.25);
			const upper = Math.min(1 - (SPLIT_MIN_RELEASES + SPLIT_HANDLE) / width, 0.8);
			if (lower > upper) return SPLIT_DEFAULT;
			return Math.min(Math.max(value, lower), upper);
		}

		/**
		 * Issues and latest releases side by side with a draggable divider. Below
		 * SPLIT_STACK_BELOW the row stacks and the divider disappears.
		 */
		function SplitRow({ left, right, t }) {
			const container = react.useRef(null);
			const [width, setWidth] = react.useState(0);
			const [ratio, setRatio] = react.useState(SPLIT_DEFAULT);
			const [dragging, setDragging] = react.useState(false);
			const [hovered, setHovered] = react.useState(false);
			const [focused, setFocused] = react.useState(false);
			const startRatio = react.useRef(SPLIT_DEFAULT);
			const origin = react.useRef(0);
			const latest = react.useRef(0);
			const frame = react.useRef(null);

			react.useLayoutEffect(() => {
				const element = container.current;
				if (element === null) return;
				const measure = () => setWidth(element.getBoundingClientRect().width);
				measure();
				if (typeof ResizeObserver === "undefined") {
					window.addEventListener("resize", measure);
					return () => window.removeEventListener("resize", measure);
				}
				const observer = new ResizeObserver(measure);
				observer.observe(element);
				return () => observer.disconnect();
			}, []);

			react.useEffect(() => {
				return () => {
					if (frame.current !== null) cancelAnimationFrame(frame.current);
				};
			}, []);

			react.useEffect(() => {
				if (!dragging) return;
				const body = document.body;
				const cursor = body.style.cursor;
				const selection = body.style.userSelect;
				body.style.cursor = "col-resize";
				body.style.userSelect = "none";
				return () => {
					body.style.cursor = cursor;
					body.style.userSelect = selection;
				};
			}, [dragging]);

			const stacked = width > 0 && width < SPLIT_STACK_BELOW;
			const effective = clampRatio(ratio, width);
			const minPercent = Math.round(clampRatio(0, width) * 100);
			const maxPercent = Math.round(clampRatio(1, width) * 100);
			const percent = Math.round(effective * 100);

			react.useEffect(() => {
				if (!dragging) return;
				const move = (event) => {
					latest.current = event.clientX;
					frame.current ??= requestAnimationFrame(() => {
						frame.current = null;
						if (width <= 0) return;
						setRatio(clampRatio(startRatio.current + (latest.current - origin.current) / width, width));
					});
				};
				const stop = () => {
					if (frame.current !== null) {
						cancelAnimationFrame(frame.current);
						frame.current = null;
					}
					if (width > 0) {
						setRatio(clampRatio(startRatio.current + (latest.current - origin.current) / width, width));
					}
					setDragging(false);
				};
				window.addEventListener("pointermove", move);
				window.addEventListener("pointerup", stop);
				window.addEventListener("pointercancel", stop);
				window.addEventListener("blur", stop);
				return () => {
					window.removeEventListener("pointermove", move);
					window.removeEventListener("pointerup", stop);
					window.removeEventListener("pointercancel", stop);
					window.removeEventListener("blur", stop);
				};
			}, [dragging, width]);

			const onPointerDown = (event) => {
				if (event.pointerType === "mouse" && event.button !== 0) return;
				event.preventDefault();
				try {
					event.currentTarget.setPointerCapture(event.pointerId);
				} catch {
					// Window listeners carry the drag when pointer capture is unavailable.
				}
				startRatio.current = effective;
				origin.current = event.clientX;
				latest.current = event.clientX;
				setDragging(true);
			};

			const onKeyDown = (event) => {
				if (event.key !== "ArrowLeft" && event.key !== "ArrowRight" && event.key !== "Home" && event.key !== "End") return;
				event.preventDefault();
				if (event.key === "Home") {
					setRatio(clampRatio(0, width));
					return;
				}
				if (event.key === "End") {
					setRatio(clampRatio(1, width));
					return;
				}
				const step = event.shiftKey ? 0.08 : SPLIT_STEP;
				setRatio(clampRatio(effective + (event.key === "ArrowRight" ? step : -step), width));
			};

			return h(
				"div",
				{
					ref: container,
					style: stacked
						? { display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: 14, alignItems: "start" }
						: {
								display: "grid",
								gridTemplateColumns: `minmax(0, ${effective}fr) ${SPLIT_HANDLE}px minmax(0, ${1 - effective}fr)`,
								alignItems: "start"
							}
				},
				left,
				stacked
					? null
					: h(
							"div",
							{
								role: "separator",
								"aria-orientation": "vertical",
								"aria-label": t("split.resize"),
								"aria-valuemin": minPercent,
								"aria-valuemax": maxPercent,
								"aria-valuenow": percent,
								title: t("split.hint"),
								tabIndex: 0,
								onPointerDown,
								onKeyDown,
								onDoubleClick: () => setRatio(clampRatio(SPLIT_DEFAULT, width)),
								onMouseEnter: () => setHovered(true),
								onMouseLeave: () => setHovered(false),
								onFocus: () => setFocused(true),
								onBlur: () => setFocused(false),
								style: {
									position: "relative",
									display: "flex",
									justifyContent: "center",
									alignItems: "stretch",
									alignSelf: "stretch",
									cursor: "col-resize",
									touchAction: "none",
									minHeight: 0,
									outline: focused ? "2px solid color-mix(in srgb, currentColor 45%, transparent)" : "none",
									outlineOffset: 2
								}
							},
							h("div", {
								"aria-hidden": "true",
								style: {
									width: 2,
									borderRadius: 1,
									background: "currentColor",
									opacity: dragging || hovered || focused ? 0.45 : 0.12,
									transition: "opacity 120ms ease"
								}
							})
						),
				right
			);
		}

		/** The dashboard body: header, numbers, top contributors, issues, releases, repos. */
		function MonitorPanel({ t }) {
			const [snapshot, setSnapshot] = react.useState({ status: "loading" });
			const [contributors, setContributors] = react.useState({ status: "loading" });
			const [releases, setReleases] = react.useState({ status: "loading" });
			const [busy, setBusy] = react.useState(false);
			const [attempt, setAttempt] = react.useState(0);
			const abort = react.useRef(null);

			const load = react.useCallback(async (force) => {
				if (abort.current !== null) abort.current.abort();
				const controller = new AbortController();
				abort.current = controller;
				if (force) setBusy(true);

				const snapshotTask = getJson(SNAPSHOT_PATH, force, controller.signal)
					.then((data) => {
						if (!controller.signal.aborted) setSnapshot({ status: "ready", data });
					})
					.catch((error) => {
						if (controller.signal.aborted) return;
						setSnapshot((previous) => ({
							status: "error",
							data: previous.data,
							error: messageOf(error)
						}));
						setAttempt((value) => value + 1);
					});

				const contributorsTask = getJson(CONTRIBUTORS_PATH, force, controller.signal)
					.then((data) => {
						if (!controller.signal.aborted) setContributors({ status: "ready", data });
					})
					.catch((error) => {
						if (controller.signal.aborted) return;
						setContributors((previous) => ({
							status: "error",
							data: previous.data,
							error: messageOf(error)
						}));
						setAttempt((value) => value + 1);
					});

				const releasesTask = getJson(RELEASES_PATH, force, controller.signal)
					.then((data) => {
						if (!controller.signal.aborted) setReleases({ status: "ready", data });
					})
					.catch((error) => {
						if (controller.signal.aborted) return;
						setReleases((previous) => ({
							status: "error",
							data: previous.data,
							error: messageOf(error)
						}));
						setAttempt((value) => value + 1);
					});

				await Promise.allSettled([snapshotTask, contributorsTask, releasesTask]);
				if (!controller.signal.aborted) setBusy(false);
			}, []);

			react.useEffect(() => {
				load(false);
				const timer = window.setInterval(() => load(false), REFRESH_MS);
				return () => {
					window.clearInterval(timer);
					if (abort.current !== null) abort.current.abort();
				};
			}, [load]);

			const failed =
				snapshot.status === "error" ||
				contributors.status === "error" ||
				releases.status === "error";
			react.useEffect(() => {
				if (!failed) return;
				const timer = window.setTimeout(() => load(false), RETRY_MS);
				return () => window.clearTimeout(timer);
			}, [failed, attempt, load]);

			const data = snapshot.data;
			const org = data?.org?.login ?? "CodandoTV";
			const warnings = [
				...(data?.warnings ?? []),
				...(contributors.data?.warnings ?? []),
				...(releases.data?.warnings ?? [])
			];
			const updatedAt =
				typeof data?.fetchedAt === "number" && data.fetchedAt > 0
					? new Date(data.fetchedAt).toLocaleTimeString()
					: null;
			const contributorTotal =
				contributors.data?.total === undefined ? "…" : count(contributors.data.total);

			return h(
				"div",
				{
					style: {
						height: "100%",
						minHeight: 0,
						overflowY: "auto",
						overflowX: "hidden"
					}
				},
				h(
					"div",
					{
						style: {
							maxWidth: 1120,
							margin: "0 auto",
							padding: "24px 28px 48px",
							display: "flex",
							flexDirection: "column",
							gap: 16
						}
					},
					h(
						"header",
						{
							style: {
								display: "flex",
								alignItems: "center",
								gap: 14,
								flexWrap: "wrap"
							}
						},
						data?.org?.avatarUrl
							? h("img", {
									src: data.org.avatarUrl,
									alt: "",
									width: 44,
									height: 44,
									style: { borderRadius: 10, display: "block" }
								})
							: null,
						h(
							"div",
							{ style: { display: "flex", flexDirection: "column", gap: 2, minWidth: 0 } },
							h(
								"h1",
								{ style: { margin: 0, fontSize: 21, fontWeight: 650, letterSpacing: "-0.2px" } },
								data?.org?.name ?? "CodandoTV"
							),
							h(
								"div",
								{
									style: {
										...MUTED,
										display: "flex",
										alignItems: "center",
										gap: 7,
										flexWrap: "wrap",
										fontSize: 12.5
									}
								},
								h(
									"a",
									{
										href: data?.org?.url ?? `https://github.com/${org}`,
										target: "_blank",
										rel: "noreferrer",
										style: { color: "inherit" }
									},
									`@${org}`
								),
								h("span", null, "·"),
								h("span", null, plural(t, "header.repos", data?.stars?.repoCount ?? 0, { n: count(data?.stars?.repoCount ?? 0) })),
								updatedAt === null ? null : h("span", null, "·"),
								updatedAt === null ? null : h("span", null, t("header.updated", { time: updatedAt }))
							)
						),
						h(
							"div",
							{ style: { marginLeft: "auto", display: "flex", alignItems: "center", gap: 10 } },
							h("span", { style: { ...MUTED, fontSize: 12 } }, t("header.auto")),
							h(
								"button",
								{
									type: "button",
									onClick: () => load(true),
									disabled: busy,
									style: { ...BUTTON, opacity: busy ? 0.55 : 1 }
								},
								busy ? t("action.refreshing") : t("action.refresh")
							)
						)
					),
					warnings.length > 0
						? h(
								"div",
								{
									style: {
										...CARD,
										padding: "10px 14px",
										fontSize: 12,
										borderColor: "color-mix(in srgb, #d29922 40%, transparent)",
										background: "color-mix(in srgb, #d29922 8%, transparent)"
									}
								},
								warnings.join(" · ")
							)
						: null,
					snapshot.status === "error" && data === undefined
						? h(
								"div",
								{ style: CARD },
								h("div", { style: { fontWeight: 600, marginBottom: 4 } }, t("error.title")),
								h("div", { style: { ...MUTED, fontSize: 12.5 } }, t("error.hint")),
								h(
									"div",
									{ style: { fontSize: 12, marginTop: 8, fontFamily: "ui-monospace, monospace" } },
									snapshot.error
								),
								h(
									"button",
									{ type: "button", onClick: () => load(true), style: { ...BUTTON, marginTop: 12 } },
									t("action.retry")
								)
							)
						: null,
					h(
						"div",
						{
							style: {
								display: "grid",
								gridTemplateColumns: "repeat(auto-fit, minmax(185px, 1fr))",
								gap: 12
							}
						},
						h(StatCard, {
							label: t("stat.issues"),
							value: data?.issues === undefined ? "…" : count(data.issues.total),
							hint: plural(t, "stat.issues.hint", data?.issues?.repos ?? 0)
						}),
						h(StatCard, {
							label: t("stat.stars"),
							value: data?.stars === undefined ? "…" : count(data.stars.total),
							hint: plural(t, "stat.stars.hint", data?.stars?.repoCount ?? 0)
						}),
						h(StatCard, {
							label: t("stat.contributors"),
							value: contributorTotal,
							hint: t("stat.contributors.hint")
						})
					),
					h(ContributorsStrip, { state: contributors, t }),
					h(SplitRow, {
						t,
						left: h(IssuesCard, { state: snapshot, t, org }),
						right: h(ReleasesCard, { state: releases, t })
					}),
					h(ReposCard, { state: snapshot, t }),
					h("div", { style: { ...MUTED, fontSize: 11.5 } }, t("footer.note"))
				)
			);
		}

		/** Required services: the slot registry and dictionaries. */
		const inject = ["slots", "locale"];

		/** Client plugin body: register the dashboard panel and its sidebar entry. */
		function apply(ctx) {
			const t = ctx.locale.bind(NS);
			ctx.effect(
				() => ctx.locale.register(NS, { en, pt }),
				"codando-monitor: dictionaries"
			);
			ctx.slots.inject("sidebar.panellist", () =>
				ctx.slots.register(
					{
						name: "sidebar.panellist",
						id: "codando-monitor",
						order: 40,
						locale: NS,
						label: () => t("panel.label"),
						inject: () => ({ t })
					},
					PanelIcon
				)
			);
			ctx.slots.inject("main", () =>
				ctx.slots.register(
					{
						name: "main",
						key: "codando-monitor",
						locale: NS,
						inject: () => ({ t })
					},
					MonitorPanel
				)
			);
		}

		exports.apply = apply;
		exports.inject = inject;
		return module.exports;
	}
});
