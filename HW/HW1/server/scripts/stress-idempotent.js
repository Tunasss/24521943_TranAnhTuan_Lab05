import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import app from '../app.js';
import { EvidenceReel } from '../models/EvidenceReel.js';
import { AppealSignature } from '../models/AppealSignature.js';
import { SEED_REELS } from './seed.js';

async function runStressTest() {
  let mongod;
  let server;

  try {
    process.env.VOTER_HASH_SECRET =
      process.env.VOTER_HASH_SECRET || 'hw1-stress-test-hmac-secret-key-2026';

    let uri = process.env.MONGODB_URI;
    if (!uri) {
      mongod = await MongoMemoryServer.create();
      uri = mongod.getUri();
    }

    await mongoose.connect(uri);
    await AppealSignature.deleteMany({});
    await EvidenceReel.deleteMany({});
    await AppealSignature.init();

    const [targetReel] = await EvidenceReel.insertMany(SEED_REELS);
    const reelId = targetReel._id.toString();

    server = await new Promise((resolve) => {
      const s = app.listen(0, () => resolve(s));
    });
    const { port } = server.address();
    const baseUrl = `http://127.0.0.1:${port}`;

    console.log('=== HW1 IDEMPOTENT ENDORSEMENT CONCURRENCY STRESS TEST ===');
    console.log(`Target Reel ID: ${reelId}`);

    // Case 1: 20 concurrent requests with the SAME voterId -> 1 x 200, 19 x 409, endorsements +1
    const sameVoterId = crypto.randomUUID();
    const duplicateResponses = await Promise.all(
      Array.from({ length: 20 }, () =>
        fetch(`${baseUrl}/api/v2/reels/${reelId}/endorse`, {
          method: 'PATCH',
          headers: { 'X-Voter-Id': sameVoterId },
        })
      )
    );
    const dup200 = duplicateResponses.filter((r) => r.status === 200).length;
    const dup409 = duplicateResponses.filter((r) => r.status === 409).length;
    console.log(`[Case 1] 20 concurrent identical voterId -> 200: ${dup200}, 409: ${dup409}`);
    assert.equal(dup200, 1, 'Expected strictly 1 HTTP 200 for 20 identical concurrent votes');
    assert.equal(dup409, 19, 'Expected strictly 19 HTTP 409 for 20 identical concurrent votes');

    const afterDup = await EvidenceReel.findById(reelId).lean();
    assert.equal(afterDup.endorsements, 1, 'Endorsements must increment by exactly 1');

    // Case 2: 30 concurrent requests with 30 DISTINCT voterIds -> 30 x 200, endorsements +30 (total 31)
    const distinctResponses = await Promise.all(
      Array.from({ length: 30 }, () =>
        fetch(`${baseUrl}/api/v2/reels/${reelId}/endorse`, {
          method: 'PATCH',
          headers: { 'X-Voter-Id': crypto.randomUUID() },
        })
      )
    );
    const dist200 = distinctResponses.filter((r) => r.status === 200).length;
    console.log(`[Case 2] 30 concurrent distinct voterIds -> 200: ${dist200}`);
    assert.equal(dist200, 30, 'Expected all 30 distinct voter endorsements to succeed');

    // Case 3: Validation guards (400 missing voterId, 400 malformed voterId, 400 invalid ObjectId, 404 nonexistent)
    const missingVoter = await fetch(`${baseUrl}/api/v2/reels/${reelId}/endorse`, {
      method: 'PATCH',
    });
    const badVoter = await fetch(`${baseUrl}/api/v2/reels/${reelId}/endorse`, {
      method: 'PATCH',
      headers: { 'X-Voter-Id': 'not-a-uuid' },
    });
    const badId = await fetch(`${baseUrl}/api/v2/reels/invalid-id/endorse`, {
      method: 'PATCH',
      headers: { 'X-Voter-Id': crypto.randomUUID() },
    });
    const missingId = await fetch(
      `${baseUrl}/api/v2/reels/${new mongoose.Types.ObjectId().toString()}/endorse`,
      {
        method: 'PATCH',
        headers: { 'X-Voter-Id': crypto.randomUUID() },
      }
    );

    console.log(
      `[Case 3] Guards -> missingVoter: ${missingVoter.status}, badVoter: ${badVoter.status}, badId: ${badId.status}, notFound: ${missingId.status}`
    );
    assert.equal(missingVoter.status, 400);
    assert.equal(badVoter.status, 400);
    assert.equal(badId.status, 400);
    assert.equal(missingId.status, 404);

    // Case 4: Verify DB consistency between EvidenceReel.endorsements and AppealSignature.countDocuments
    const finalReel = await EvidenceReel.findById(reelId).lean();
    const signatureCount = await AppealSignature.countDocuments({ reelId });
    console.log(
      `[Case 4] DB Consistency -> endorsements=${finalReel.endorsements}, AppealSignature.countDocuments=${signatureCount}`
    );
    assert.equal(finalReel.endorsements, 31);
    assert.equal(signatureCount, 31);
    console.log('ALL HW1 CONCURRENCY AND IDEMPOTENCY ASSERTIONS PASSED');
  } finally {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
    await mongoose.disconnect().catch(() => {});
    if (mongod) {
      await mongod.stop();
    }
  }
}

runStressTest().catch((err) => {
  console.error('STRESS TEST FAILED:', err);
  process.exit(1);
});
