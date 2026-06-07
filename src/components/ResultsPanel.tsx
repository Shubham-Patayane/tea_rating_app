import type { TeaAggregate } from "../lib/aggregate";
import {
  aggregateByTea,
  entriesSortedByFriend,
  entryAvg,
  favoriteTeasPerFriend,
  topTier,
} from "../lib/aggregate";
import type { TeaEntry } from "../types";
import { TEA_TYPES } from "../types";
import { compactScoreLine } from "../lib/ratingDimensions";
import { ResultsCharts } from "./ResultsCharts";

interface ResultsPanelProps {
  teas: TeaEntry[];
}

function typeLabel(t: TeaEntry["type"]) {
  return TEA_TYPES.find((x) => x.value === t)?.label ?? t;
}

function teaSubtitle(type: TeaEntry["type"], brand: string) {
  return `${typeLabel(type)}${brand ? ` · ${brand}` : ""}`;
}

export function ResultsPanel({ teas }: ResultsPanelProps) {
  const aggregated = aggregateByTea(teas);
  const winners = topTier(aggregated);
  const perFriendFavorites = favoriteTeasPerFriend(teas);
  const byFriend = entriesSortedByFriend(teas);

  if (teas.length === 0) {
    return (
      <p className="rounded-2xl border border-dashed border-leaf-300 bg-white/50 py-12 text-center text-steam-900/50 dark:border-leaf-700/40 dark:bg-steam-900/35 dark:text-leaf-50/55">
        Add tastings from each friend, then come back here for favorites, who
        rated what, and the group’s winning tea.
      </p>
    );
  }

  if (aggregated.length === 0) {
    return null;
  }

  return (
    <div className="space-y-8">
      <ResultsCharts teas={teas} />

      <section
        className="rounded-2xl border-2 border-violet-200/90 bg-gradient-to-br from-violet-50/90 to-purple-50/40 p-6 shadow-sm dark:border-violet-400/25 dark:from-violet-950/35 dark:to-purple-950/20"
        aria-labelledby="favorites-heading"
      >
        <h2
          id="favorites-heading"
          className="font-display text-2xl font-semibold text-pot-900 dark:text-leaf-50"
        >
          Each friend’s favorite tea
        </h2>
        <p className="mt-1 text-sm text-steam-900/60 dark:text-leaf-50/65">
          Best average score among the teas they rated (if they rate the same
          tea twice, those scores are averaged first). Ties show multiple
          teas.
        </p>
        {perFriendFavorites.length === 0 ? (
          <p className="mt-4 text-sm text-steam-900/50 dark:text-leaf-50/55">
            No named tasters yet — add a name with each entry.
          </p>
        ) : (
          <ul className="mt-4 space-y-3">
            {perFriendFavorites.map(({ friendName, teas: favs }) => (
              <li
                key={friendName}
                className="rounded-xl border border-violet-200/60 bg-white/85 px-4 py-3 dark:border-violet-400/20 dark:bg-steam-900/45"
              >
                <p className="font-display font-semibold text-pot-900 dark:text-leaf-50">
                  {friendName}
                </p>
                <ul className="mt-2 space-y-1 text-sm text-steam-900/80 dark:text-leaf-50/80">
                  {favs.map((t, i) => (
                    <li key={`${t.displayName}-${t.type}-${i}`}>
                      <span className="font-medium text-violet-900 dark:text-violet-200">
                        {t.displayName}
                      </span>
                      <span className="text-steam-900/55 dark:text-leaf-50/55">
                        {" "}
                        ({teaSubtitle(t.type, t.brand)}) —{" "}
                      </span>
                      <span className="font-semibold tabular-nums text-violet-900 dark:text-violet-200">
                        {t.score.toFixed(2)} / 5
                      </span>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section
        className="rounded-2xl border-2 border-amber-200/80 bg-gradient-to-br from-amber-50/90 to-orange-50/50 p-6 shadow-sm dark:border-amber-400/25 dark:from-amber-950/25 dark:to-orange-950/15"
        aria-labelledby="winner-heading"
      >
        <h2
          id="winner-heading"
          className="font-display text-2xl font-semibold text-pot-900 dark:text-leaf-50"
        >
          {winners.length > 1 ? "Group favorites (tie)" : "Group favorite"}
        </h2>
        <p className="mt-1 text-sm text-steam-900/60 dark:text-leaf-50/65">
          Tea with the highest average score across the whole group (same tea =
          same name, type, and brand). This is everyone’s combined pick.
        </p>
        <ul className="mt-4 space-y-3">
          {winners.map((w) => (
            <li
              key={w.key}
              className="rounded-xl border border-amber-200/60 bg-white/80 px-4 py-3 dark:border-amber-400/20 dark:bg-steam-900/45"
            >
              <p className="font-display text-lg font-semibold text-pot-900 dark:text-leaf-50">
                {w.displayName}
              </p>
              <p className="text-sm text-steam-900/60 dark:text-leaf-50/65">
                {typeLabel(w.type)}
                {w.brand ? ` · ${w.brand}` : ""} · {w.friendCount} friend
                {w.friendCount === 1 ? "" : "s"} scored it ·{" "}
                <span className="font-semibold text-amber-900 dark:text-amber-200">
                  group score {w.finalScore.toFixed(2)}
                </span>{" "}
                / 5
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="who-heading">
        <h2
          id="who-heading"
          className="font-display text-xl font-semibold text-pot-900 dark:text-leaf-50"
        >
          Who rated what
        </h2>
        <p className="mt-1 text-sm text-steam-900/55 dark:text-leaf-50/55">
          Every tea each friend tried, sorted with their highest scores first.
        </p>
        {byFriend.length === 0 ? (
          <p className="mt-4 text-sm text-steam-900/50 dark:text-leaf-50/55">
            No entries yet.
          </p>
        ) : (
          <ul className="mt-4 space-y-5">
            {byFriend.map(({ friendName, entries }) => (
              <li
                key={friendName}
                className="rounded-2xl border border-leaf-200/70 bg-white/70 p-4 dark:border-leaf-700/40 dark:bg-steam-900/45"
              >
                <p className="font-display font-semibold text-pot-900 dark:text-leaf-50">
                  {friendName}
                </p>
                <ul className="mt-2 space-y-1.5 border-t border-leaf-100 pt-3 text-sm dark:border-leaf-700/30">
                  {entries.map((r) => (
                    <li
                      key={r.id}
                      className="flex flex-wrap items-baseline justify-between gap-2"
                    >
                      <span className="text-steam-900 dark:text-leaf-50">
                        <span className="font-medium">{r.name.trim()}</span>
                        <span className="text-steam-900/55 dark:text-leaf-50/55">
                          {" "}
                          ({teaSubtitle(r.type, r.brand.trim())})
                        </span>
                      </span>
                      <span className="tabular-nums text-steam-900/75 dark:text-leaf-50/70">
                        avg {entryAvg(r).toFixed(1)} · {compactScoreLine(r)}
                      </span>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="leaderboard-heading">
        <h2
          id="leaderboard-heading"
          className="font-display text-xl font-semibold text-pot-900 dark:text-leaf-50"
        >
          Group leaderboard
        </h2>
        <p className="mt-1 text-sm text-steam-900/55 dark:text-leaf-50/55">
          Teas ranked by average of each friend’s personal six-dimension
          average.
        </p>
        <div className="mt-4 overflow-x-auto rounded-2xl border border-leaf-200 bg-white/80 dark:border-leaf-700/40 dark:bg-steam-900/45">
          <table className="w-full min-w-[42rem] text-left text-sm">
            <thead>
              <tr className="border-b border-leaf-200 bg-leaf-50/80 text-xs font-semibold uppercase tracking-wide text-leaf-800 dark:border-leaf-700/30 dark:bg-steam-900/35 dark:text-leaf-200">
                <th className="px-3 py-3">#</th>
                <th className="px-3 py-3">Tea</th>
                <th className="px-3 py-3">Friends</th>
                <th className="px-3 py-3 text-right">Score</th>
                <th className="hidden px-2 py-3 text-center sm:table-cell" title="Aroma">A</th>
                <th className="hidden px-2 py-3 text-center sm:table-cell" title="Taste">T</th>
                <th className="hidden px-2 py-3 text-center md:table-cell" title="Mouthfeel">M</th>
                <th className="hidden px-2 py-3 text-center md:table-cell" title="Finish">F</th>
                <th className="hidden px-2 py-3 text-center lg:table-cell" title="Sweetness">S</th>
                <th className="hidden px-2 py-3 text-center sm:table-cell" title="Overall">O</th>
              </tr>
            </thead>
            <tbody>
              {aggregated.map((row, i) => (
                <LeaderRow key={row.key} rank={i + 1} row={row} />
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="by-tea-heading">
        <h2
          id="by-tea-heading"
          className="font-display text-xl font-semibold text-pot-900 dark:text-leaf-50"
        >
          Scores by tea
        </h2>
        <p className="mt-1 text-sm text-steam-900/55 dark:text-leaf-50/55">
          Same grouping as the leaderboard — see each friend’s score for that
          tea.
        </p>
        <ul className="mt-4 space-y-6">
          {aggregated.map((group) => (
            <li
              key={group.key}
              className="rounded-2xl border border-leaf-200/70 bg-white/70 p-4 dark:border-leaf-700/40 dark:bg-steam-900/45"
            >
              <p className="font-display font-semibold text-pot-900 dark:text-leaf-50">
                {group.displayName}
                <span className="ml-2 text-sm font-normal text-steam-900/55 dark:text-leaf-50/55">
                  ({typeLabel(group.type)}
                  {group.brand ? ` · ${group.brand}` : ""})
                </span>
              </p>
              <ul className="mt-3 space-y-2 border-t border-leaf-100 pt-3 dark:border-leaf-700/30">
                {group.ratings.map((r) => (
                  <li
                    key={r.id}
                    className="flex flex-wrap items-baseline justify-between gap-2 text-sm"
                  >
                    <span className="font-medium text-leaf-800 dark:text-leaf-200">
                      {r.friendName}
                    </span>
                    <span className="tabular-nums text-steam-900/80 dark:text-leaf-50/75">
                      avg {entryAvg(r).toFixed(1)} · {compactScoreLine(r)}
                    </span>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function LeaderRow({ rank, row }: { rank: number; row: TeaAggregate }) {
  const medal =
    rank === 1 ? "🥇" : rank === 2 ? "🥈" : rank === 3 ? "🥉" : null;
  return (
    <tr className="border-b border-leaf-100 last:border-0">
      <td className="px-3 py-3 tabular-nums text-steam-900/70 dark:text-leaf-50/70">
        {medal ? <span aria-hidden>{medal} </span> : null}
        {rank}
      </td>
      <td className="px-3 py-3 font-medium text-pot-900 dark:text-leaf-50">
        {row.displayName}
      </td>
      <td className="px-3 py-3 text-steam-900/70 dark:text-leaf-50/70">
        {row.friendCount}
      </td>
      <td className="px-3 py-3 text-right font-semibold tabular-nums text-amber-900 dark:text-amber-200">
        {row.finalScore.toFixed(2)}
      </td>
      <td className="hidden px-2 py-3 text-center tabular-nums sm:table-cell dark:text-leaf-50/75">
        {row.avgAroma.toFixed(1)}
      </td>
      <td className="hidden px-2 py-3 text-center tabular-nums sm:table-cell dark:text-leaf-50/75">
        {row.avgTaste.toFixed(1)}
      </td>
      <td className="hidden px-2 py-3 text-center tabular-nums md:table-cell dark:text-leaf-50/75">
        {row.avgMouthfeel.toFixed(1)}
      </td>
      <td className="hidden px-2 py-3 text-center tabular-nums md:table-cell dark:text-leaf-50/75">
        {row.avgFinish.toFixed(1)}
      </td>
      <td className="hidden px-2 py-3 text-center tabular-nums lg:table-cell dark:text-leaf-50/75">
        {row.avgSweetness.toFixed(1)}
      </td>
      <td className="hidden px-2 py-3 text-center tabular-nums sm:table-cell dark:text-leaf-50/75">
        {row.avgOverall.toFixed(1)}
      </td>
    </tr>
  );
}
