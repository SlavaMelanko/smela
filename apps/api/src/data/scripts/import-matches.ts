/* eslint-disable no-console, node/no-process-env */

/**
 * Import finished matches from log parser reports (Markdown) into the database
 *
 * Every match is linked to the team in TEAM_ID. A match that is already
 * imported is skipped, but it is still linked to the team.
 *
 * Usage (from apps/api):
 *   TEAM_ID=<team uuid> bun src/data/scripts/import-matches.ts <report.md>...
 *   Add --dry-run to print what would be imported without writing.
 *
 * Bun loads apps/api/.env* (the local database by default). Exported
 * POSTGRES_* variables take precedence, so to target the managed database:
 *   eval "$(bash ../../infra/run.sh database output -json connection \
 *     | jq -r 'to_entries[] | "export \(.key)=\(.value | tostring | @sh)"')"
 */

import { and, eq } from 'drizzle-orm'
import { readFile } from 'node:fs/promises'

import { db } from '../clients'
import { matchesTable, matchPlayersTable, matchTeamsTable } from '../schema'
import { parseMatchReport } from './match-report'

const UUID = /^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/i

const args = process.argv.slice(2)
const dryRun = args.includes('--dry-run')
const files = args.filter(arg => !arg.startsWith('--'))
const teamId = process.env['TEAM_ID']

if (!teamId || !UUID.test(teamId)) {
  console.error('❌ TEAM_ID must be a team uuid')
  process.exit(1)
}

if (files.length === 0) {
  console.error('❌ Pass at least one report file')
  process.exit(1)
}

const importReport = async (file: string) => {
  const { match, players } = parseMatchReport(await readFile(file, 'utf8'))
  const label = `${match.mapName} ${match.ctScore}:${match.tScore} (${players.length} players)`

  if (dryRun) {
    console.log(`🔎 ${file}: ${label}`)

    return
  }

  await db.transaction(async tx => {
    const [created] = await tx
      .insert(matchesTable)
      .values(match)
      .onConflictDoNothing()
      .returning({ id: matchesTable.id })

    const matchId =
      created?.id ??
      (
        await tx
          .select({ id: matchesTable.id })
          .from(matchesTable)
          .where(
            and(
              eq(matchesTable.startedAt, match.startedAt),
              eq(matchesTable.mapName, match.mapName)
            )
          )
      )[0].id

    await tx
      .insert(matchTeamsTable)
      .values({ matchId, teamId })
      .onConflictDoNothing()

    if (created) {
      // The report has no log userid, so the row order is the id
      await tx.insert(matchPlayersTable).values(
        players.map((player, i) => ({
          ...player,
          matchId,
          gameUserId: i + 1
        }))
      )
    }
  })

  console.log(`✅ ${file}: ${label}`)
}

for (const file of files) {
  await importReport(file)
}

process.exit(0)
