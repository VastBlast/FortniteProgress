import { setTimeout as sleep } from 'node:timers/promises';
import seasons from '../../seasons.ts';
import { renderProgressCard } from '../art/card.ts';
import { type Milestone, postText, upcomingMilestones } from './schedule.ts';
import { createClient, createPost, isTransient, uploadImage } from './x.ts';

const RETRY_DELAY = 60_000;
const MAX_TIMER = 2 ** 31 - 1;

// As a container's first process, Node would otherwise ignore the stop signal.
process.on('SIGTERM', () => process.exit(0));

const client = createClient();

/** Like sleep, but safe for waits longer than Node's ~24.8 day timer limit. */
async function sleepUntil(time: number) {
  for (let left = time - Date.now(); left > 0; left = time - Date.now()) {
    await sleep(Math.min(left, MAX_TIMER));
  }
}

/** Retries transient failures until the next milestone is due, since a late post would be stale. */
async function publish(milestone: Milestone, staleAt: number) {
  const label = `${milestone.season.title} ${milestone.percent}%`;
  let mediaId: string | undefined;
  for (;;) {
    try {
      mediaId ??= await uploadImage(
        client,
        await renderProgressCard(milestone.season, milestone.percent),
        `${label} progress bar`,
      );
      console.log(`Posted ${label} (${await createPost(client, postText(milestone), mediaId)})`);
      return;
    } catch (error) {
      if (!isTransient(error) || Date.now() + RETRY_DELAY >= staleAt) {
        console.error(`Giving up on ${label}`, error);
        return;
      }
      console.error(`Failed to post ${label}, retrying`, error);
      await sleep(RETRY_DELAY);
    }
  }
}

const { data: account } = await client.users.getMe();
console.log(`Posting as @${account?.username}`);

const queue = upcomingMilestones(seasons, Date.now());
for (const milestone of queue) {
  console.log(`Next: ${milestone.season.title} ${milestone.percent}% at ${new Date(milestone.at).toISOString()}`);
  await sleepUntil(milestone.at);
  await publish(milestone, queue.find(({ at }) => at > milestone.at)?.at ?? Number.POSITIVE_INFINITY);
}

console.log('All configured seasons are posted. Add the next one to seasons.ts.');
await sleepUntil(Number.POSITIVE_INFINITY);
