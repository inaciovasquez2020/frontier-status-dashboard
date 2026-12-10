import { VerificationExplorer } from "./components/VerificationExplorer";
import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import rawRepos from "./data/status-data.json";
import rawPublicRepositoryInventory from "./data/public-repositories.json";

export type RepoStatus =
  | "Certified Frontier"
  | "Status-Locked Frontier"
  | "Conditional Frontier"
  | "Proof-Hole Triage"
  | "Sorry-Quarantined"
  | "METADATA_SNAPSHOT_MERGED"
  | "CONDITIONAL_PREFIX_EMBEDDING_REDUCTION";

export type Repo = {
  metadataOnly?: boolean;
  excludeFromMetrics?: boolean;
  name: string;
  domain: string;
  status: RepoStatus;
  integrity: number;
  theoremClosure: number; theoremClosureLabel?: string; theoremMetricApplicable?: boolean; closureScaleMetricApplicable?: boolean;
  ci: "green" | "yellow" | "red";
  boundary: string;
  url: string;
};

type PublicRepositoryInventoryRow = {
  name: string;
  url: string;
  defaultBranch: string;
};

export const CLOSURE_SCALE_LABEL = "Scoped closure-scale indicator";

export const repos: Repo[] = rawRepos as Repo[];
export const publicRepositoryInventory = rawPublicRepositoryInventory as PublicRepositoryInventoryRow[];

export const publicRepos: Repo[] = repos.filter(
  (repo) =>
    !repo.metadataOnly &&
    !repo.excludeFromMetrics &&
    repo.name !== "Internal" &&
    String(repo.status) !== "INTERNAL_AGGREGATE_ONLY",
);

const statusTone: Record<RepoStatus, string> = {
  "Certified Frontier": "bg-emerald-50 text-emerald-700 border-emerald-200",
  "Status-Locked Frontier": "bg-blue-50 text-blue-700 border-blue-200",
  "Conditional Frontier": "bg-amber-50 text-amber-700 border-amber-200",
  "Proof-Hole Triage": "bg-orange-50 text-orange-700 border-orange-200",
  "Sorry-Quarantined": "bg-rose-50 text-rose-700 border-rose-200",
  "METADATA_SNAPSHOT_MERGED": "bg-slate-50 text-slate-700 border-slate-200",
  "CONDITIONAL_PREFIX_EMBEDDING_REDUCTION": "bg-amber-50 text-amber-700 border-amber-200",
};

export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

export function uniqueDomains(items: Repo[]) {
  return ["All", ...Array.from(new Set(items.map((repo) => repo.domain)))];
}

export function filterRepos(items: Repo[], query: string, domain: string) {
  const q = query.trim().toLowerCase();

  return items.filter((repo) => {
    const matchesQuery =
      !q ||
      repo.name.toLowerCase().includes(q) ||
      repo.domain.toLowerCase().includes(q) ||
      repo.status.toLowerCase().includes(q) ||
      repo.boundary.toLowerCase().includes(q);

    const matchesDomain = domain === "All" || repo.domain === domain;

    return matchesQuery && matchesDomain;
  });
}

export function average(values: number[]) {
  if (values.length === 0) return 0;
  return Math.round(values.reduce((sum, value) => sum + value, 0) / values.length);
}

type IconName =
  | "shield"
  | "warning"
  | "check"
  | "branch"
  | "search"
  | "external"
  | "activity"
  | "lock";

function Icon({ name, className = "h-4 w-4" }: { name: IconName; className?: string }) {
  const common = {
    className,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };

  if (name === "shield") {
    return (
      <svg {...common}>
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" />
        <path d="m9 12 2 2 4-4" />
      </svg>
    );
  }

  if (name === "warning") {
    return (
      <svg {...common}>
        <path d="m21.7 18-8-14a2 2 0 0 0-3.4 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.7-3Z" />
        <path d="M12 9v4" />
        <path d="M12 17h.01" />
      </svg>
    );
  }

  if (name === "check") {
    return (
      <svg {...common}>
        <circle cx="12" cy="12" r="10" />
        <path d="m9 12 2 2 4-4" />
      </svg>
    );
  }

  if (name === "branch") {
    return (
      <svg {...common}>
        <circle cx="6" cy="6" r="3" />
        <circle cx="18" cy="18" r="3" />
        <path d="M6 9v3a6 6 0 0 0 6 6h3" />
        <path d="M6 9v12" />
      </svg>
    );
  }

  if (name === "search") {
    return (
      <svg {...common}>
        <circle cx="11" cy="11" r="8" />
        <path d="m21 21-4.35-4.35" />
      </svg>
    );
  }

  if (name === "external") {
    return (
      <svg {...common}>
        <path d="M15 3h6v6" />
        <path d="M10 14 21 3" />
        <path d="M21 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5" />
      </svg>
    );
  }

  if (name === "activity") {
    return (
      <svg {...common}>
        <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
      </svg>
    );
  }

  return (
    <svg {...common}>
      <rect x="3" y="11" width="18" height="10" rx="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  );
}

function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("rounded-3xl border bg-white shadow-sm", className)}>{children}</div>;
}

function CardContent({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={className}>{children}</div>;
}

function Button({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <button
      type="button"
      className={cn(
        "inline-flex items-center justify-center rounded-2xl bg-slate-900 px-5 py-3 text-base font-medium text-white shadow-sm transition hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-300",
        className,
      )}
    >
      {children}
    </button>
  );
}

function Metric({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="rounded-2xl border bg-white p-4 shadow-sm">
      <div className="text-sm text-slate-500">{label}</div>
      <div className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">{value}</div>
    </div>
  );
}


export default function FrontierStatusDashboard() {
  if (window.location.pathname.startsWith("/verification")) return <VerificationExplorer />;
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All");

  const domains = useMemo(() => uniqueDomains(publicRepos), []);

  const repositoryRows: Repo[] = [];
  const linkOnlyRows: Repo[] = [];
  const seenRepositoryNames = new Set<string>();

  for (const repo of publicRepos) {
    const repositoryRoot = `https://github.com/inaciovasquez2020/${repo.name}`;

    if (repo.url === repositoryRoot && !seenRepositoryNames.has(repo.name)) {
      seenRepositoryNames.add(repo.name);
      repositoryRows.push(repo);
      continue;
    }

    linkOnlyRows.push(repo);
  }

  const chronosLinkRows = linkOnlyRows.filter(
    (repo) => repo.name.toLowerCase().includes("chronos") || repo.url.includes("/chronos-urf-rr"),
  );

  const chronosRepoRoot = "https://github.com/inaciovasquez2020/chronos-urf-rr";

  const chronosLinkUrl = (artifact: Repo) => {
    if (artifact.name === "Chronos PR459 README build-closeout sync") {
      return `${chronosRepoRoot}/pull/459`;
    }

    if (artifact.url === chronosRepoRoot) {
      return null;
    }

    return artifact.url;
  };

  const visibleChronosLinkRows = chronosLinkRows.filter((artifact) => chronosLinkUrl(artifact) !== null);

  const urfCoreLinkRows = linkOnlyRows.filter((repo) =>
    repo.name === "URF finite Markov-kernel stack",
  );
  const cslibFmtLinkRows = linkOnlyRows.filter((repo) =>
    repo.name === "Finite graph distance layer",
  );

  const indexLinkRows = linkOnlyRows.filter(
    (repo) =>
      !chronosLinkRows.includes(repo) &&
      !urfCoreLinkRows.includes(repo) &&
      !cslibFmtLinkRows.includes(repo),
  );

  const filtered = useMemo(() => filterRepos(repositoryRows, query, filter), [repositoryRows, query, filter]);

  const metricRepos = repositoryRows;
  const greenCount = metricRepos.filter((repo) => repo.ci === "green").length;

  return (
    <main className="min-h-screen bg-slate-50 p-6 text-slate-900">
  <nav aria-label="Research network navigation" className="mx-auto mb-5 flex max-w-7xl flex-wrap items-center gap-x-5 gap-y-3 border-b border-slate-200 pb-4 text-sm">
    <a className="font-semibold text-slate-900 underline underline-offset-4" href="https://inaciovasquez2020.github.io/">Vasquez Research</a>
    <a className="text-slate-700 hover:underline" href="https://inaciovasquez2020.github.io/#projects">Research</a>
    <a className="text-slate-700 hover:underline" href="https://github.com/inaciovasquez2020/vasquez-index">Repository Index</a>
    <a className="text-slate-700 hover:underline" href="https://inaciovasquez2020.github.io/publications.html">Publications</a>
    <a className="text-slate-700 hover:underline" href="/verification">Verification Explorer</a>
    <a className="text-slate-700 hover:underline" href="https://inaciovasquez2020.github.io/contact.html">Contact</a>
  </nav>

      <div className="mx-auto max-w-7xl space-y-6">
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="rounded-3xl border bg-white p-8 shadow-sm"
        >
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border bg-slate-50 px-3 py-1 text-sm text-slate-600">
                <Icon name="lock" />
                Public claim-boundary dashboard
              </div>
              <h1 className="text-4xl font-semibold tracking-tight lg:text-5xl">Frontier Status Dashboard</h1>
              <p className="mt-4 text-lg leading-8 text-slate-600">
                A public index of recorded repository integrity, theorem boundaries, historical CI receipts, and external-review readiness. These records are not live CI telemetry.
              </p>
            </div>
            <Button className="px-5 py-6">Export Status Report</Button>
          </div>
        </motion.section>

        <section className="grid gap-4 md:grid-cols-3">
          <Metric label="Tracked status rows" value={metricRepos.length} />
          <Metric label="Recorded green CI rows" value={`${greenCount}/${metricRepos.length}`} />
          <Metric label="Claim-boundary policy" value="No theorem promotion" />
        </section>

        <p className="text-sm text-slate-600">Recorded CI labels may refer to older revisions or intentionally disabled workflows. Check the source repository Actions page for exact-revision results. Inventory synchronization does not refresh proof or CI status.</p>

        <section aria-labelledby="public-source-checkpoints-20261210" className="rounded-3xl border bg-white p-6 shadow-sm">
          <h2 id="public-source-checkpoints-20261210" className="text-xl font-semibold">Public source checkpoints — 10 December 2026</h2>
          <p className="mt-3 text-sm text-slate-700">Dated navigation only: <a className="underline" href="https://github.com/inaciovasquez2020/poincare-new-derivation/commit/7066f32121fbe3ed9021750a09bfffa645de5cbe">Poincaré #214</a> records scoped simplicial gluing; global descent remains open. <a className="underline" href="https://github.com/inaciovasquez2020/chronos-urf-rr/commit/0e4fb7d8ce1d6c7a48ad03685539e56f7163f9d3">Chronos #1414</a> records nonwinding quotient causal order; the complete four-event probability theorem remains open. <a className="underline" href="https://github.com/inaciovasquez2020/dfm-mkc-cosmology/commit/53587191d711c30a5f39e325c63c3cc464bf8a5a">DFM-MKC #367</a> records a DES-Dovekie likelihood baseline; empirical superiority is not established and repository-wide Lean CI is disabled.</p>
        </section>

        <section aria-labelledby="scoped-research-certificates" className="rounded-3xl border bg-white p-6 shadow-sm">
          <h2 id="scoped-research-certificates" className="text-xl font-semibold">Scoped research certificates — 29 November 2026</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-slate-700">
            <li><a className="font-medium underline" href="https://github.com/inaciovasquez2020/dfm-mkc-cosmology/pull/365">DFM–MKC — electric EMD principal constraints</a>. Exact computation checks the background and auxiliary matrix, and the paper calculation gives positive kinetic and luminal principal gradient forms for the nine nonzero-momentum polarizations.</li>
            <li><a className="font-medium underline" href="https://github.com/inaciovasquez2020/urf-core/pull/623">URF Core — simultaneous S3 conjugacy</a>. Lean proves the count of simultaneous conjugacy orbits of actual S3 tuples for every natural length.</li>
          </ul>
          <p className="mt-3 text-sm text-slate-600">These checks cover the linked mathematical statements. The physical origin of event sampling, viability of a complete five-dimensional action, and empirical discrimination remain open.</p>
        </section>

        <section aria-labelledby="curated-releases-heading" className="rounded-3xl border bg-white p-6 shadow-sm">
          <h2 id="curated-releases-heading" className="text-lg font-semibold text-slate-900">
            Curated public research releases — 2026-11-01
          </h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            Two checksum-pinned publication snapshots, distributed separately from their private source
            repositories. Public release and integrity verification do not imply peer review or theorem closure.
          </p>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <article className="rounded-2xl border bg-slate-50 p-4">
              <h3 className="font-medium text-slate-900">Chronos — conditional research</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                Scoped entropy-depth manuscript and signed certificates. No unconditional universal theorem,
                complexity separation, or validated physical bridge is claimed.
              </p>
              <a className="mt-3 inline-block text-sm underline underline-offset-4"
                 href="https://github.com/inaciovasquez2020/chronos-curated-release/releases/tag/snapshot-2026-11-01"
                 target="_blank" rel="noreferrer">
                View published Chronos snapshot
              </a>
              <p className="mt-2 text-xs text-slate-500">
                ZIP SHA-256: <code className="break-all">5469fa9f404dc5470035b96f209e98839829671035130f24ac347906b8800387</code>
              </p>
            </article>
            <article className="rounded-2xl border bg-slate-50 p-4">
              <h3 className="font-medium text-slate-900">Overlap-rigidity — conditional oracle bound</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                Information-acquisition bound for an idealized hidden-assignment oracle. The required explicit
                high-girth family is not constructed; no SAT algorithm lower bound or P vs NP proof is claimed.
              </p>
              <a className="mt-3 inline-block text-sm underline underline-offset-4"
                 href="https://github.com/inaciovasquez2020/overlap-rigidity-oracle-release/releases/tag/snapshot-2026-11-01"
                 target="_blank" rel="noreferrer">
                View published overlap-rigidity snapshot
              </a>
              <p className="mt-2 text-xs text-slate-500">
                ZIP SHA-256: <code className="break-all">401382dbd0b290648cabc585c267f8ba7289653da71be5522414f76f8db58c97</code>
              </p>
            </article>
          </div>
          <p className="mt-4 text-xs leading-5 text-slate-500">
            Provenance and scope are recorded in the{" "}
            <a className="underline underline-offset-4"
               href="https://github.com/inaciovasquez2020/vasquez-index/blob/main/REGISTRY.md"
               target="_blank" rel="noreferrer">vasquez-index registry</a>.
            These links are publication references only and do not affect dashboard metrics or claim status.
          </p>
        </section>

        <section className="rounded-3xl border bg-white p-6 shadow-sm">
          <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
            <div>
              <div className="flex items-center gap-2 text-lg font-semibold text-slate-900">
                <Icon name="branch" />
                Public repository inventory
              </div>
              <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">
                {publicRepositoryInventory.length} GitHub-visible public repositories. Inventory listing only; inclusion does not imply theorem status, CI success, or scientific validation.
              </p>
            </div>
          </div>
          <div className="mt-5 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {publicRepositoryInventory.map((repo) => (
              <a
                key={repo.name}
                href={repo.url}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between gap-3 rounded-2xl border bg-slate-50 px-4 py-3 text-sm text-slate-700 hover:bg-slate-100"
              >
                <span>
                  <span className="block font-medium text-slate-900">{repo.name}</span>
                  <span className="mt-1 block text-xs text-slate-500">default: {repo.defaultBranch}</span>
                </span>
                <Icon name="external" className="h-4 w-4 shrink-0" />
              </a>
            ))}
          </div>
        </section>

        <section className="grid gap-4 lg:grid-cols-[1fr_280px]">
          <div className="relative">
            <Icon name="search" className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search repository, domain, status, or boundary..."
              className="h-14 w-full rounded-2xl border bg-white pl-12 pr-4 text-base shadow-sm outline-none focus:ring-2 focus:ring-slate-300"
              aria-label="Search repositories"
            />
          </div>
          <select
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            className="h-14 rounded-2xl border bg-white px-4 text-base shadow-sm outline-none focus:ring-2 focus:ring-slate-300"
            aria-label="Filter by domain"
          >
            {domains.map((domain) => (
              <option key={domain} value={domain}>
                {domain}
              </option>
            ))}
          </select>
        </section>

        <section className="grid gap-4 lg:grid-cols-2">
          {filtered.map((repo, index) => (
            <motion.div
              key={repo.name}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.04, duration: 0.25 }}
            >
              <Card className="h-full">
                <CardContent className="space-y-5 p-6">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2 text-sm text-slate-500">
                        <Icon name="branch" />
                        {repo.domain}
                      </div>
                      <h2 className="mt-2 text-2xl font-semibold tracking-tight">
                        {repo.name === "Finite graph distance layer" ? "cslib-fmt" : repo.name}
                      </h2>
                    </div>
                    <span className={cn("rounded-full border px-3 py-1 text-sm font-medium", statusTone[repo.status])}>
                      {repo.status}
                    </span>
                  </div>

                  <div className="rounded-2xl border bg-slate-50 p-4">
                    <div className="mb-2 flex items-center gap-2 text-sm font-medium text-slate-700">
                      <Icon name="lock" />
                      Claim boundary
                    </div>
                    <p className="text-sm leading-6 text-slate-600">{repo.boundary}</p>

                    {repo.name === "chronos-urf-rr" && visibleChronosLinkRows.length > 0 ? (
                      <div className="rounded-2xl border bg-slate-50 p-4">
                        <div className="mb-2 flex items-center gap-2 text-sm font-medium text-slate-700">
                          <Icon name="activity" />
                          Chronos evidence links
                        </div>
                        <div className="space-y-2">
                          {visibleChronosLinkRows.map((artifact) => (
                            <a
                              key={`${artifact.name}-${artifact.url}`}
                              href={chronosLinkUrl(artifact) ?? artifact.url}
                              target="_blank"
                              rel="noreferrer"
                              className="flex items-center justify-between gap-3 rounded-xl border bg-white px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
                            >
                              <span>{artifact.name}</span>
                              <Icon name="external" className="h-4 w-4 shrink-0" />
                            </a>
                          ))}
                        </div>
                      </div>
                    ) : null}

                    {repo.name === "urf-core" && urfCoreLinkRows.length > 0 ? (
                      <div className="rounded-2xl border bg-slate-50 p-4">
                        <div className="mb-2 flex items-center gap-2 text-sm font-medium text-slate-700">
                          <Icon name="activity" />
                          URF Core evidence links
                        </div>
                        <div className="space-y-2">
                          {urfCoreLinkRows.map((artifact) => (
                            <a
                              key={`${artifact.name}-${artifact.url}`}
                              href={artifact.url}
                              target="_blank"
                              rel="noreferrer"
                              className="flex items-center justify-between gap-3 rounded-xl border bg-white px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
                            >
                              <span>{artifact.name}</span>
                              <Icon name="external" className="h-4 w-4 shrink-0" />
                            </a>
                          ))}
                        </div>
                      </div>
                    ) : null}

                    {repo.name === "cslib-fmt" && cslibFmtLinkRows.length > 0 ? (
                      <div className="rounded-2xl border bg-slate-50 p-4">
                        <div className="mb-2 flex items-center gap-2 text-sm font-medium text-slate-700">
                          <Icon name="activity" />
                          cslib-fmt evidence links
                        </div>
                        <div className="space-y-2">
                          {cslibFmtLinkRows.map((artifact) => (
                            <a
                              key={`${artifact.name}-${artifact.url}`}
                              href={artifact.url}
                              target="_blank"
                              rel="noreferrer"
                              className="flex items-center justify-between gap-3 rounded-xl border bg-white px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
                            >
                              <span>{artifact.name}</span>
                              <Icon name="external" className="h-4 w-4 shrink-0" />
                            </a>
                          ))}
                        </div>
                      </div>
                    ) : null}
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div className="rounded-xl border bg-slate-50 p-3">
                      <div className="text-slate-500">Integrity</div>
                      <div className="mt-1 font-semibold text-slate-900">{repo.integrity}%</div>
                    </div>
                    <div className="rounded-xl border bg-slate-50 p-3">
                      <div className="text-slate-500">{CLOSURE_SCALE_LABEL}</div>
                      <div className="mt-1 font-semibold text-slate-900">
                        {repo.theoremClosureLabel ?? `${repo.theoremClosure}%`}
                      </div>
                    </div>
                  </div>

                  <a
                    href={repo.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 text-sm font-medium text-slate-900 underline decoration-slate-300 underline-offset-4 hover:decoration-slate-900"
                  >
                    Open repository <Icon name="external" />
                  </a>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </section>

        {indexLinkRows.length > 0 ? (
          <section className="rounded-3xl border bg-white p-6 shadow-sm">
            <div className="mb-4 flex items-center gap-2 text-lg font-semibold text-slate-900">
              <Icon name="activity" />
              Additional public evidence
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              {indexLinkRows.map((artifact) => (
                <a
                  key={`${artifact.name}-${artifact.url}`}
                  href={artifact.url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between gap-3 rounded-2xl border bg-slate-50 px-4 py-3 text-sm text-slate-700 hover:bg-slate-100"
                >
                  <span>{artifact.name}</span>
                  <Icon name="external" className="h-4 w-4 shrink-0" />
                </a>
              ))}
            </div>
          </section>
        ) : null}
      </div>
    </main>
  );
}
