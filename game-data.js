import { MongoClient } from 'mongodb';

const COLLECTION_NAME = 'userbases';
const SIM_COUNTERS_COLLECTION = 'southking_sim_counters';
export const SIM_PRICE = 500;
let clientPromise;
let writeClientPromise;

function hasExplicitDatabase(uri) {
  if (typeof uri !== 'string') return false;
  const authorityAndPath = uri.replace(/^mongodb(?:\+srv)?:\/\//i, '').split(/[?#]/, 1)[0];
  const slash = authorityAndPath.lastIndexOf('/');
  return slash >= 0 && authorityAndPath.slice(slash + 1).trim().length > 0;
}

function databaseName(uri) {
  if (typeof uri !== 'string' || !/^mongodb(?:\+srv)?:\/\//i.test(uri)) return '';
  const authorityAndPath = uri.replace(/^mongodb(?:\+srv)?:\/\//i, '').split(/[?#]/, 1)[0];
  const slash = authorityAndPath.lastIndexOf('/');
  return slash >= 0 ? authorityAndPath.slice(slash + 1) : '';
}

export function dataConfigurationReady(env = process.env) {
  return Boolean(env.SOUTHKING_MONGODB_URI && env.SOUTHKING_GUILD_ID && /^\d{15,22}$/.test(env.SOUTHKING_GUILD_ID) && hasExplicitDatabase(env.SOUTHKING_MONGODB_URI));
}

export function writeConfigurationReady(env = process.env) {
  return Boolean(env.SOUTHKING_MONGODB_WRITE_URI && env.SOUTHKING_MONGODB_URI && env.SOUTHKING_GUILD_ID && /^\d{15,22}$/.test(env.SOUTHKING_GUILD_ID) && hasExplicitDatabase(env.SOUTHKING_MONGODB_WRITE_URI) && databaseName(env.SOUTHKING_MONGODB_WRITE_URI) === databaseName(env.SOUTHKING_MONGODB_URI));
}

async function getCollection() {
  const uri = process.env.SOUTHKING_MONGODB_URI;
  if (!dataConfigurationReady()) throw new Error('game_data_not_configured');
  if (!clientPromise) {
    const client = new MongoClient(uri, {
      appName: 'SouthKingRP-Web',
      serverSelectionTimeoutMS: 7000,
      connectTimeoutMS: 7000,
      maxPoolSize: 5,
      readPreference: 'secondaryPreferred'
    });
    clientPromise = client.connect().then(connected => connected.db().collection(COLLECTION_NAME)).catch(error => {
      clientPromise = undefined;
      throw error;
    });
  }
  return clientPromise;
}

async function getWriteCollections() {
  if (!writeConfigurationReady()) throw new Error('sim_write_not_configured');
  if (!writeClientPromise) {
    const client = new MongoClient(process.env.SOUTHKING_MONGODB_WRITE_URI, {
      appName: 'SouthKingRP-SIM-Purchase',
      serverSelectionTimeoutMS: 7000,
      connectTimeoutMS: 7000,
      socketTimeoutMS: 12000,
      maxPoolSize: 3
    });
    writeClientPromise = client.connect().then(connected => {
      const db = connected.db();
      return {
        users: db.collection(COLLECTION_NAME),
        counters: db.collection(SIM_COUNTERS_COLLECTION),
        database: db,
        client: connected
      };
    }).catch(error => {
      writeClientPromise = undefined;
      throw error;
    });
  }
  return writeClientPromise;
}

export async function findGameUser(discordId) {
  const collection = await getCollection();
  return collection.findOne(
    { guild: process.env.SOUTHKING_GUILD_ID, user: discordId },
    { projection: { _id: 0, guild: 1, user: 1, characters: 1, phone: 1 } }
  );
}

export function acceptedCharacters(userRecord) {
  if (!Array.isArray(userRecord?.characters)) return [];
  return userRecord.characters.flatMap((character, index) => {
    const identity = character?.id;
    if (!identity?.first || identity.accepted !== true) return [];
    const first = safeText(identity.first, 80);
    const last = safeText(identity.last, 80);
    return [{
      index,
      first,
      last,
      fullName: [first, last].filter(Boolean).join(' '),
      birthday: safeText(identity.date, 80),
      place: safeText(identity.place, 80),
      gender: safeText(identity.gender, 32),
      number: Number.isFinite(Number(identity.number)) ? Number(identity.number) : null,
      job: safeText(identity.job, 60),
      phoneNumber: validSimNumber(character.phoneNumber) ? character.phoneNumber : null
    }];
  });
}

export function summarizeInventory(items) {
  if (!Array.isArray(items)) return [];
  return items.slice(0, 200).map((entry, index) => {
    if (typeof entry === 'string') return { id: String(index), name: safeText(entry, 100), quantity: null };
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) return null;
    const name = entry.name ?? entry.itemName ?? entry.item ?? entry.label ?? entry.title;
    const quantity = entry.amount ?? entry.count ?? entry.quantity;
    return {
      id: String(index),
      name: safeText(name, 100) || `عنصر ${index + 1}`,
      quantity: Number.isFinite(Number(quantity)) ? Math.max(0, Number(quantity)) : null
    };
  }).filter(Boolean);
}

function safeText(value, limit) {
  if (typeof value !== 'string' && typeof value !== 'number') return '';
  return String(value).replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, limit);
}

export function selectedCharacterData(userRecord, characterIndex) {
  const character = Array.isArray(userRecord?.characters) ? userRecord.characters[characterIndex] : null;
  if (!character?.id?.first || character.id.accepted !== true) return null;
  return {
    character: acceptedCharacters(userRecord).find(item => item.index === characterIndex) || null,
    balance: {
      cash: Number.isFinite(Number(character.cash)) ? Number(character.cash) : 0,
      bank: Number.isFinite(Number(character.bank)) ? Number(character.bank) : 0
    },
    inventory: summarizeInventory(character.inv),
    phoneNumber: validSimNumber(character.phoneNumber) ? character.phoneNumber : null
  };
}

export function positiveMoneyAmount(value) {
  const amount = typeof value === 'number' ? value : Number(String(value ?? '').trim());
  return Number.isSafeInteger(amount) && amount > 0 ? amount : null;
}

export function bankRestriction(character) {
  if (!character?.id?.accepted) return 'character_not_accepted';
  if (character.prison?.status) return 'bank_unavailable_in_prison';
  if (character.clamped) return 'bank_unavailable_while_clamped';
  if (character.serviceBlocked?.status) return 'bank_service_blocked';
  return null;
}

function bankPayload(character) {
  return {
    cash: Number.isFinite(Number(character?.cash)) ? Number(character.cash) : 0,
    bank: Number.isFinite(Number(character?.bank)) ? Number(character.bank) : 0,
    transactions: Array.isArray(character?.transactions) ? character.transactions.slice(-25).reverse().map(entry => ({
      type: safeText(entry?.type, 32),
      amount: Number.isSafeInteger(Number(entry?.amount)) ? Number(entry.amount) : 0,
      other: Number.isFinite(Number(entry?.other)) ? Number(entry.other) : null,
      date: Number.isFinite(Number(entry?.date)) ? Number(entry.date) : null
    })) : []
  };
}

export async function getBankData(discordId, characterIndex) {
  if (typeof discordId !== 'string' || !/^\d{15,22}$/.test(discordId) || !Number.isInteger(characterIndex) || characterIndex < 0 || characterIndex > 20) return { error: 'invalid_character' };
  const { users } = await getWriteCollections();
  const record = await users.findOne(
    { guild: process.env.SOUTHKING_GUILD_ID, user: discordId },
    { projection: { _id: 0, characters: 1 } }
  );
  const character = record?.characters?.[characterIndex];
  const restriction = bankRestriction(character);
  if (restriction) return { error: restriction };
  return bankPayload(character);
}

export async function performBankOperation({ discordId, characterIndex, operation, amount: rawAmount, recipientIdentity }) {
  if (typeof discordId !== 'string' || !/^\d{15,22}$/.test(discordId) || !Number.isInteger(characterIndex) || characterIndex < 0 || characterIndex > 20) return { error: 'invalid_character' };
  if (!['deposit', 'withdraw', 'transfer'].includes(operation)) return { error: 'invalid_bank_operation' };
  const amount = positiveMoneyAmount(rawAmount);
  if (amount === null) return { error: 'invalid_amount' };
  const { users, client } = await getWriteCollections();
  const guild = process.env.SOUTHKING_GUILD_ID;
  const sourceSelector = { guild, user: discordId };
  const sourcePath = `characters.${characterIndex}`;
  const sourceRecord = await users.findOne(sourceSelector, { projection: { characters: 1 } });
  const sourceCharacter = sourceRecord?.characters?.[characterIndex];
  const restriction = bankRestriction(sourceCharacter);
  if (restriction) return { error: restriction };

  const makeTransaction = (type, other = null) => ({ type, amount, other, date: Date.now() });
  const appendTransaction = (type, other = null) => ({
    $push: { [`${sourcePath}.transactions`]: { $each: [makeTransaction(type, other)], $slice: -25 } }
  });

  if (operation === 'deposit' || operation === 'withdraw') {
    const debit = operation === 'deposit' ? 'cash' : 'bank';
    const credit = operation === 'deposit' ? 'bank' : 'cash';
    const type = operation;
    const update = await users.updateOne(
      {
        ...sourceSelector,
        [`${sourcePath}.id.accepted`]: true,
        [`${sourcePath}.prison.status`]: { $ne: true },
        [`${sourcePath}.clamped`]: { $ne: true },
        [`${sourcePath}.serviceBlocked.status`]: { $ne: true },
        [`${sourcePath}.${debit}`]: { $gte: amount }
      },
      {
        $inc: { [`${sourcePath}.${debit}`]: -amount, [`${sourcePath}.${credit}`]: amount },
        ...appendTransaction(type)
      }
    );
    if (update.matchedCount !== 1) return { error: operation === 'deposit' ? 'insufficient_cash' : 'insufficient_bank_balance' };
    const latest = await users.findOne(sourceSelector, { projection: { characters: 1 } });
    return { ok: true, ...bankPayload(latest?.characters?.[characterIndex]) };
  }

  const identity = Number(recipientIdentity);
  if (!Number.isSafeInteger(identity) || identity < 1) return { error: 'invalid_recipient' };
  const receiverRecord = await users.findOne({ guild, 'characters.id.number': { $in: [identity, String(identity)] }, 'characters.id.accepted': true });
  if (!receiverRecord) return { error: 'recipient_not_found' };
  if (receiverRecord.user === discordId) return { error: 'cannot_transfer_to_self' };
  const receiverIndex = receiverRecord.characters.findIndex(character => character?.id?.accepted === true && Number(character?.id?.number) === identity);
  if (receiverIndex < 0) return { error: 'recipient_not_found' };
  const receiverPath = `characters.${receiverIndex}`;
  const session = client.startSession();
  try {
    await session.withTransaction(async () => {
      const debit = await users.updateOne(
        {
          ...sourceSelector,
          [`${sourcePath}.id.accepted`]: true,
          [`${sourcePath}.prison.status`]: { $ne: true },
          [`${sourcePath}.clamped`]: { $ne: true },
          [`${sourcePath}.serviceBlocked.status`]: { $ne: true },
          [`${sourcePath}.bank`]: { $gte: amount }
        },
        {
          $inc: { [`${sourcePath}.bank`]: -amount },
          $push: { [`${sourcePath}.transactions`]: { $each: [makeTransaction('transfer_out', identity)], $slice: -25 } }
        },
        { session }
      );
      if (debit.matchedCount !== 1) throw new Error('insufficient_bank_balance');
      const credit = await users.updateOne(
        { guild, user: receiverRecord.user, [`${receiverPath}.id.accepted`]: true, [`${receiverPath}.id.number`]: receiverRecord.characters[receiverIndex].id.number },
        {
          $inc: { [`${receiverPath}.bank`]: amount },
          $push: { [`${receiverPath}.transactions`]: { $each: [makeTransaction('transfer_in', Number(sourceCharacter?.id?.number) || null)], $slice: -25 } }
        },
        { session }
      );
      if (credit.matchedCount !== 1) throw new Error('recipient_not_found');
    });
  } catch (error) {
    if (['insufficient_bank_balance', 'recipient_not_found'].includes(error?.message)) return { error: error.message };
    throw error;
  } finally {
    await session.endSession();
  }
  const latest = await users.findOne(sourceSelector, { projection: { characters: 1 } });
  return { ok: true, ...bankPayload(latest?.characters?.[characterIndex]), recipientIdentity: identity };
}

export function validSimNumber(value) {
  return typeof value === 'string' && /^05\d{8}$/.test(value);
}

export function formatSimNumber(sequence) {
  if (!Number.isSafeInteger(sequence) || sequence < 1 || sequence > 99_999_999) {
    throw new RangeError('sim_number_pool_exhausted');
  }
  return `05${String(sequence).padStart(8, '0')}`;
}

export function canOpenPhone(userRecord, characterIndex) {
  const character = Array.isArray(userRecord?.characters) ? userRecord.characters[characterIndex] : null;
  return Boolean(character?.id?.accepted === true && validSimNumber(character.phoneNumber));
}

export async function purchaseSim(discordId, characterIndex) {
  if (typeof discordId !== 'string' || !/^\d{15,22}$/.test(discordId) || !Number.isInteger(characterIndex) || characterIndex < 0 || characterIndex > 20) {
    return { error: 'invalid_character' };
  }

  const { users, counters } = await getWriteCollections();
  const prefix = `characters.${characterIndex}`;
  const selector = { guild: process.env.SOUTHKING_GUILD_ID, user: discordId };
  // Numeric array paths are not supported in projections; read the whole array.
  const projection = { _id: 0, characters: 1 };
  const record = await users.findOne(selector, { projection });
  const character = record?.characters?.[characterIndex];
  if (!character?.id?.accepted) return { error: 'character_not_accepted' };
  if (validSimNumber(character.phoneNumber)) {
    return { ok: true, alreadyOwned: true, phoneNumber: character.phoneNumber, cash: Number(character.cash) || 0 };
  }
  if (character.phoneNumber) return { error: 'sim_record_invalid' };
  if (!Number.isFinite(Number(character.cash)) || Number(character.cash) < SIM_PRICE) return { error: 'insufficient_cash' };

  const counter = await counters.findOneAndUpdate(
    { _id: 'sim-number-sequence' },
    { $inc: { next: 1 } },
    { upsert: true, returnDocument: 'after', includeResultMetadata: false }
  );
  const phoneNumber = formatSimNumber(counter?.next);
  const update = await users.updateOne(
    {
      ...selector,
      [`${prefix}.id.accepted`]: true,
      [`${prefix}.cash`]: { $gte: SIM_PRICE },
      [`${prefix}.phoneNumber`]: { $in: [null, ''] }
    },
    {
      $inc: { [`${prefix}.cash`]: -SIM_PRICE },
      $set: { [`${prefix}.phoneNumber`]: phoneNumber, [`${prefix}.phonePurchasedAt`]: new Date() }
    }
  );

  if (update.matchedCount !== 1) {
    const latest = await users.findOne(selector, { projection });
    const latestCharacter = latest?.characters?.[characterIndex];
    if (validSimNumber(latestCharacter?.phoneNumber)) {
      return { ok: true, alreadyOwned: true, phoneNumber: latestCharacter.phoneNumber, cash: Number(latestCharacter.cash) || 0 };
    }
    if (Number(latestCharacter?.cash) < SIM_PRICE) return { error: 'insufficient_cash' };
    return { error: 'purchase_conflict' };
  }

  return { ok: true, alreadyOwned: false, phoneNumber, cash: Number(character.cash) - SIM_PRICE };
}

export const collectionName = COLLECTION_NAME;
